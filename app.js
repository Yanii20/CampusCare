require("dotenv").config();

// =====================================
// SESSION SECRET VALIDATION
// =====================================

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === "test"
    ? "campuscare-test-only-session-secret"
    : "");

if (
  process.env.NODE_ENV !== "test" &&
  SESSION_SECRET.length < 32
) {
  throw new Error(
    "SESSION_SECRET is missing or too short. Configure a secure secret in your environment."
  );
}

const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const db = require("./config/database");
const SqliteStore = require("better-sqlite3-session-store")(session);

const app = express();
const PORT = process.env.PORT || 3000;

const PUBLIC_DIR = path.join(__dirname, "public");

const DATA_DIR =
  process.env.CAMPUSCARE_DATA_DIR ||
  path.join(__dirname, "public");

const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const PROFILE_UPLOAD_DIR = path.join(UPLOADS_DIR, "profiles");
const REQUEST_UPLOAD_DIR = path.join(UPLOADS_DIR, "requests");

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif"
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif"
]);

const VALID_SPECIALTIES = [
  "Electrical",
  "Plumbing",
  "Furniture",
  "Air Conditioning",
  "Cleaning",
  "Other"
];

fs.mkdirSync(PROFILE_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(REQUEST_UPLOAD_DIR, { recursive: true });


// =====================================
// DATABASE MIGRATIONS
// =====================================

function ensureColumn(tableName, columnName, columnDefinition) {
  const columns = db.pragma(`table_info(${tableName})`);

  const columnExists = columns.some(
    column => column.name === columnName
  );

  if (!columnExists) {
    db.exec(`
      ALTER TABLE ${tableName}
      ADD COLUMN ${columnName} ${columnDefinition}
    `);
  }
}

ensureColumn("users", "specialty", "TEXT");
ensureColumn("users", "profile_photo", "TEXT");
ensureColumn("users", "phone", "TEXT");
ensureColumn("users", "department", "TEXT");

ensureColumn("requests", "photo_path", "TEXT");
ensureColumn("requests", "completion_photo_path", "TEXT");

db.exec(`
  CREATE TABLE IF NOT EXISTS ratings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    staff_id INTEGER,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    feedback TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (request_id)
      REFERENCES requests(id)
      ON DELETE CASCADE,

    FOREIGN KEY (user_id)
      REFERENCES users(id)
      ON DELETE CASCADE,

    FOREIGN KEY (staff_id)
      REFERENCES users(id)
      ON DELETE SET NULL
  )
`);

ensureColumn("ratings", "staff_id", "INTEGER");
ensureColumn("ratings", "feedback", "TEXT");
ensureColumn("ratings", "created_at", "DATETIME");


// =====================================
// IMAGE UPLOAD CONFIGURATION
// =====================================

function imageFileFilter(req, file, callback) {
  const extension = path.extname(
    file.originalname || ""
  ).toLowerCase();

  const validType = ALLOWED_IMAGE_TYPES.has(file.mimetype);
  const validExtension = ALLOWED_IMAGE_EXTENSIONS.has(extension);

  if (!validType || !validExtension) {
    return callback(
      new Error("Please upload a JPG, PNG, WEBP, or GIF image.")
    );
  }

  callback(null, true);
}

function createImageStorage(destination) {
  return multer.diskStorage({
    destination: (req, file, callback) => {
      callback(null, destination);
    },

    filename: (req, file, callback) => {
      const extension = path.extname(
        file.originalname || ""
      ).toLowerCase();

      const uniqueName =
        `${Date.now()}-${crypto.randomBytes(12).toString("hex")}${extension}`;

      callback(null, uniqueName);
    }
  });
}

const profileUpload = multer({
  storage: createImageStorage(PROFILE_UPLOAD_DIR),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1
  }
});

const requestUpload = multer({
  storage: createImageStorage(REQUEST_UPLOAD_DIR),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1
  }
});

function removeUploadedFile(file) {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
}

function removePublicUpload(publicPath) {
  if (!publicPath || typeof publicPath !== "string") {
    return;
  }

  const uploadRoot =
    path.resolve(PUBLIC_DIR, "uploads") + path.sep;

  const absolutePath = path.resolve(
    PUBLIC_DIR,
    `.${publicPath}`
  );

  if (absolutePath.startsWith(uploadRoot)) {
    fs.unlink(absolutePath, () => {});
  }
}

function uploadedPublicPath(file, folder) {
  return file
    ? `/uploads/${folder}/${file.filename}`
    : null;
}


// =====================================
// EXPRESS CONFIGURATION & PERSISTENT SESSIONS
// =====================================

app.set("view engine", "ejs");

app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));

app.use("/uploads", express.static(UPLOADS_DIR));

app.use(express.static(PUBLIC_DIR));

const sessionStore = process.env.NODE_ENV === "test"
  ? undefined
  : new SqliteStore({
      client: db,
      expired: {
        clear: true,
        intervalMs: 15 * 60 * 1000
      }
    });

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  session({
    store: sessionStore,
    name: "sid",
   secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 4
    }
  })
);


// =====================================
// GLOBAL VARIABLES
// =====================================

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.currentPath = req.path;
  res.locals.flash = req.session.flash || null;

  delete req.session.flash;

  next();
});


// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.session.flash = {
      type: "error",
      message: "Please log in to continue."
    };

    return res.redirect("/login");
  }

  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) {
      req.session.flash = {
        type: "error",
        message: "Please log in to continue."
      };

      return res.redirect("/login");
    }

    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render("error", {
        title: "Access denied",
        message: "You do not have permission to access this page."
      });
    }

    next();
  };
}

function validEmail(email) {
  return /^[a-zA-Z0-9._%+-]+@my\.cspc\.edu\.ph$/i.test(String(email || "").trim());
}

function renderError(res, status, title, message) {
  return res.status(status).render("error", {
    title,
    message
  });
}


// =====================================
// HEALTH CHECK (LAB 3 DEPLOYMENT)
// =====================================

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});


// =====================================
// HOME
// =====================================

app.get("/", (req, res) => {
  res.redirect(
    req.session.user ? "/dashboard" : "/login"
  );
});


// =====================================
// LOGIN
// =====================================

app.get("/login", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }

  res.render("login", {
    title: "Sign in",
    error: null
  });
});

app.post("/login", (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();

  const password = String(req.body.password || "");

  if (!email || !password) {
    return res.status(400).render("login", {
      title: "Sign in",
      error: "Enter both your email and password."
    });
  }

  if (!validEmail(email)) {
    return res.status(400).render("login", {
      title: "Sign in",
      error: "Only official @my.cspc.edu.ph email addresses are allowed."
    });
  }

  const account = db.prepare(
    "SELECT * FROM users WHERE email = ?"
  ).get(email);

  if (
    !account ||
    !bcrypt.compareSync(password, account.password_hash)
  ) {
    return res.status(401).render("login", {
      title: "Sign in",
      error: "Invalid email or password."
    });
  }

  req.session.user = {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    specialty: account.specialty || null,
    profile_photo: account.profile_photo || null,
    phone: account.phone || "",
    department: account.department || ""
  };

  res.redirect("/dashboard");
});


// =====================================
// LOGOUT
// =====================================

app.post("/logout", requireLogin, (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});


// =====================================
// USER PROFILE
// =====================================

app.get("/profile", requireLogin, (req, res) => {
  const profile = db.prepare(`
    SELECT
      id,
      name,
      email,
      role,
      specialty,
      profile_photo,
      phone,
      department,
      created_at
    FROM users
    WHERE id = ?
  `).get(req.session.user.id);

  if (!profile) {
    return renderError(
      res,
      404,
      "Not found",
      "Your account could not be found."
    );
  }

  res.render("profile", {
    title: "My profile",
    profile,
    error: null
  });
});

app.post(
  "/profile",
  requireLogin,
  profileUpload.single("profile_photo"),
  (req, res) => {
    const userId = req.session.user.id;

    const form = {
      name: String(req.body.name || "").trim(),

      email: String(req.body.email || "")
        .trim()
        .toLowerCase(),

      phone: String(req.body.phone || "").trim(),

      department: String(
        req.body.department || ""
      ).trim()
    };

    const currentProfile = db.prepare(`
      SELECT
        id,
        name,
        email,
        role,
        specialty,
        profile_photo,
        phone,
        department,
        created_at
      FROM users
      WHERE id = ?
    `).get(userId);

    if (!currentProfile) {
      removeUploadedFile(req.file);

      return renderError(
        res,
        404,
        "Not found",
        "Your account could not be found."
      );
    }

    if (
      form.name.length < 2 ||
      form.name.length > 80 ||
      !validEmail(form.email) ||
      form.phone.length > 30 ||
      form.department.length > 100
    ) {
      removeUploadedFile(req.file);

      return res.status(400).render("profile", {
        title: "My profile",
        profile: {
          ...currentProfile,
          ...form
        },
        error:
          "Please enter a valid name and an official @my.cspc.edu.ph email address. Phone and department must be within their length limits."
      });
    }

    const duplicateEmail = db.prepare(`
      SELECT id
      FROM users
      WHERE email = ? AND id != ?
    `).get(form.email, userId);

    if (duplicateEmail) {
      removeUploadedFile(req.file);

      return res.status(409).render("profile", {
        title: "My profile",
        profile: {
          ...currentProfile,
          ...form
        },
        error:
          "That email address is already being used by another account."
      });
    }

    const newPhotoPath = uploadedPublicPath(
      req.file,
      "profiles"
    );

    const finalPhotoPath =
      newPhotoPath ||
      currentProfile.profile_photo ||
      null;

    db.prepare(`
      UPDATE users
      SET
        name = ?,
        email = ?,
        phone = ?,
        department = ?,
        profile_photo = ?
      WHERE id = ?
    `).run(
      form.name,
      form.email,
      form.phone || null,
      form.department || null,
      finalPhotoPath,
      userId
    );

    if (
      newPhotoPath &&
      currentProfile.profile_photo
    ) {
      removePublicUpload(currentProfile.profile_photo);
    }

    req.session.user = {
      ...req.session.user,
      name: form.name,
      email: form.email,
      profile_photo: finalPhotoPath,
      phone: form.phone,
      department: form.department
    };

    req.session.flash = {
      type: "success",
      message: "Your profile has been updated."
    };

    res.redirect("/profile");
  }
);


// =====================================
// CHANGE PASSWORD
// =====================================

app.post(
  "/profile/password",
  requireLogin,
  (req, res) => {
    const currentPassword = String(
      req.body.current_password || ""
    );

    const newPassword = String(
      req.body.new_password || ""
    );

    const confirmPassword = String(
      req.body.confirm_password || ""
    );

    const account = db.prepare(`
      SELECT password_hash
      FROM users
      WHERE id = ?
    `).get(req.session.user.id);

    if (
      !account ||
      !bcrypt.compareSync(
        currentPassword,
        account.password_hash
      )
    ) {
      req.session.flash = {
        type: "error",
        message: "Your current password is incorrect."
      };

      return res.redirect("/profile");
    }

    if (newPassword.length < 8) {
      req.session.flash = {
        type: "error",
        message: "Your new password must be at least 8 characters long."
      };

      return res.redirect("/profile");
    }

    if (newPassword !== confirmPassword) {
      req.session.flash = {
        type: "error",
        message: "The new passwords do not match."
      };

      return res.redirect("/profile");
    }

    const passwordHash = bcrypt.hashSync(newPassword, 12);

    db.prepare(`
      UPDATE users
      SET password_hash = ?
      WHERE id = ?
    `).run(passwordHash, req.session.user.id);

    req.session.flash = {
      type: "success",
      message: "Your password has been changed."
    };

    res.redirect("/profile");
  }
);


// =====================================
// DASHBOARD (FILTERED BY STAFF SPECIALTY)
// =====================================

app.get("/dashboard", requireLogin, (req, res) => {
  const isAdmin = req.session.user.role === "admin";
  const isStaff = req.session.user.role === "staff";
  const userId = req.session.user.id;
  const staffSpecialty = req.session.user.specialty;

  function countRequests(status = null) {
    if (isAdmin) {
      if (!status) {
        return db.prepare(`SELECT COUNT(*) AS n FROM requests`).get().n;
      }
      return db.prepare(`SELECT COUNT(*) AS n FROM requests WHERE status = ?`).get(status).n;
    }

    if (isStaff) {
      if (staffSpecialty) {
        if (!status) {
          return db.prepare(`
            SELECT COUNT(*) AS n
            FROM requests
            WHERE category = ? OR assigned_to = ?
          `).get(staffSpecialty, userId).n;
        }
        return db.prepare(`
          SELECT COUNT(*) AS n
          FROM requests
          WHERE (category = ? OR assigned_to = ?) AND status = ?
        `).get(staffSpecialty, userId, status).n;
      }

      if (!status) {
        return db.prepare(`SELECT COUNT(*) AS n FROM requests`).get().n;
      }
      return db.prepare(`SELECT COUNT(*) AS n FROM requests WHERE status = ?`).get(status).n;
    }

    if (!status) {
      return db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        WHERE user_id = ?
      `).get(userId).n;
    }

    return db.prepare(`
      SELECT COUNT(*) AS n
      FROM requests
      WHERE user_id = ? AND status = ?
    `).get(userId, status).n;
  }

  const counts = {
    total: countRequests(),
    pending: countRequests("Pending"),
    progress: countRequests("In Progress"),
    completed: countRequests("Completed")
  };

  let recent;
  if (isAdmin) {
    recent = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name
      FROM requests
      JOIN users ON users.id = requests.user_id
      ORDER BY requests.created_at DESC
      LIMIT 6
    `).all();
  } else if (isStaff && staffSpecialty) {
    recent = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name
      FROM requests
      JOIN users ON users.id = requests.user_id
      WHERE requests.category = ? OR requests.assigned_to = ?
      ORDER BY requests.created_at DESC
      LIMIT 6
    `).all(staffSpecialty, userId);
  } else if (isStaff) {
    recent = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name
      FROM requests
      JOIN users ON users.id = requests.user_id
      ORDER BY requests.created_at DESC
      LIMIT 6
    `).all();
  } else {
    recent = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name
      FROM requests
      JOIN users ON users.id = requests.user_id
      WHERE requests.user_id = ?
      ORDER BY requests.created_at DESC
      LIMIT 6
    `).all(userId);
  }

  res.render("dashboard", {
    title: "Dashboard",
    counts,
    recent
  });
});


// =====================================
// REPORTS
// =====================================

app.get(
  "/reports",
  requireRole("admin", "staff"),
  (req, res) => {
    const isStaff = req.session.user.role === "staff";
    const staffSpecialty = req.session.user.specialty;
    const userId = req.session.user.id;

    const filterClause = (isStaff && staffSpecialty)
      ? "WHERE (requests.category = ? OR requests.assigned_to = ?)"
      : "";
    const filterParams = (isStaff && staffSpecialty)
      ? [staffSpecialty, userId]
      : [];

    const counts = {
      total: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        ${filterClause}
      `).get(...filterParams).n,

      pending: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        ${filterClause ? filterClause + " AND" : "WHERE"} status = 'Pending'
      `).get(...filterParams).n,

      progress: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        ${filterClause ? filterClause + " AND" : "WHERE"} status = 'In Progress'
      `).get(...filterParams).n,

      completed: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        ${filterClause ? filterClause + " AND" : "WHERE"} status = 'Completed'
      `).get(...filterParams).n
    };

    const requests = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name,
        ratings.rating AS requester_rating,
        ratings.feedback AS rating_feedback,
        ratings.created_at AS rating_created_at
      FROM requests
      JOIN users
        ON users.id = requests.user_id
      LEFT JOIN ratings
        ON ratings.request_id = requests.id
      ${filterClause}
      ORDER BY requests.created_at DESC
    `).all(...filterParams);

    res.render("reports", {
      title: "Reports",
      counts,
      requests
    });
  }
);


// =====================================
// CREATE MAINTENANCE REQUEST (AUTO-ROUTES TO SPECIALIST STAFF)
// =====================================

app.get(
  "/requests/new",
  requireRole("student", "faculty"),
  (req, res) => {
    res.render("new-request", {
      title: "New request",
      error: null,
      form: {}
    });
  }
);

app.post(
  "/requests",
  requireRole("student", "faculty"),
  requestUpload.single("request_photo"),
  (req, res) => {
    const form = {
      title: String(req.body.title || "").trim(),
      category: String(req.body.category || "").trim(),
      location: String(req.body.location || "").trim(),
      priority: String(req.body.priority || "Normal"),
      description: String(req.body.description || "").trim()
    };

    const priorities = [
      "Low",
      "Normal",
      "High",
      "Urgent"
    ];

    if (
      !form.title ||
      !form.category ||
      !form.location ||
      !form.description
    ) {
      removeUploadedFile(req.file);

      return res.status(400).render("new-request", {
        title: "New request",
        error: "Please complete all required fields.",
        form
      });
    }

    if (
      form.title.length > 100 ||
      form.location.length > 120 ||
      form.description.length > 1500 ||
      !VALID_SPECIALTIES.includes(form.category) ||
      !priorities.includes(form.priority)
    ) {
      removeUploadedFile(req.file);

      return res.status(400).render("new-request", {
        title: "New request",
        error: "Please check the field values and length limits.",
        form
      });
    }

    // Automatically match and assign the specialist staff with the fewest active requests
    const matchedSpecialist = db.prepare(`
      SELECT
        users.id,
        users.name,
        COUNT(requests.id) AS active_count
      FROM users
      LEFT JOIN requests
        ON requests.assigned_to = users.id
        AND requests.status != 'Completed'
      WHERE users.role = 'staff'
        AND users.specialty = ?
      GROUP BY users.id
      ORDER BY active_count ASC, users.id ASC
      LIMIT 1
    `).get(form.category);

    const assignedStaffId = matchedSpecialist ? matchedSpecialist.id : null;
    const photoPath = uploadedPublicPath(req.file, "requests");

    const result = db.prepare(`
      INSERT INTO requests (
        user_id,
        title,
        category,
        location,
        priority,
        description,
        status,
        assigned_to,
        photo_path
      )
      VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
    `).run(
      req.session.user.id,
      form.title,
      form.category,
      form.location,
      form.priority,
      form.description,
      assignedStaffId,
      photoPath
    );

    req.session.flash = {
      type: "success",
      message: matchedSpecialist
        ? `Request #${result.lastInsertRowid} was submitted and routed to ${matchedSpecialist.name} (${form.category}).`
        : `Request #${result.lastInsertRowid} was submitted.`
    };

    res.redirect("/requests/mine");
  }
);


// =====================================
// MY REQUESTS
// =====================================

app.get(
  "/requests/mine",
  requireLogin,
  (req, res) => {
    const requests = db.prepare(`
      SELECT
        requests.*,
        ratings.rating AS requester_rating,
        ratings.feedback AS rating_feedback,
        ratings.created_at AS rating_created_at
      FROM requests
      LEFT JOIN ratings
        ON ratings.request_id = requests.id
      WHERE requests.user_id = ?
      ORDER BY requests.created_at DESC
    `).all(req.session.user.id);

    res.render("my-requests", {
      title: "My requests",
      requests
    });
  }
);


// =====================================
// MANAGE MAINTENANCE REQUESTS (SCOPED TO STAFF SPECIALTY)
// =====================================

app.get(
  "/requests/manage",
  requireRole("admin", "staff"),
  (req, res) => {
    const status = String(req.query.status || "");
    const isStaff = req.session.user.role === "staff";
    const staffSpecialty = req.session.user.specialty;
    const userId = req.session.user.id;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed"
    ];

    const conditions = [];
    const params = [];

    if (isStaff && staffSpecialty) {
      conditions.push("(requests.category = ? OR requests.assigned_to = ?)");
      params.push(staffSpecialty, userId);
    }

    if (allowedStatuses.includes(status)) {
      conditions.push("requests.status = ?");
      params.push(status);
    }

    const whereClause = conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const requests = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name,
        ratings.rating AS requester_rating,
        ratings.feedback AS rating_feedback,
        ratings.created_at AS rating_created_at
      FROM requests
      JOIN users
        ON users.id = requests.user_id
      LEFT JOIN ratings
        ON ratings.request_id = requests.id
      ${whereClause}
      ORDER BY requests.created_at DESC
    `).all(...params);

    const staff = db.prepare(`
      SELECT id, name, specialty
      FROM users
      WHERE role = 'staff'
      ORDER BY name
    `).all();

    res.render("manage-requests", {
      title: "Manage requests",
      requests,
      staff,
      selectedStatus: allowedStatuses.includes(status)
        ? status
        : ""
    });
  }
);


// =====================================
// REQUEST DETAILS
// =====================================

app.get(
  "/requests/:id",
  requireLogin,
  (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return renderError(
        res,
        404,
        "Not found",
        "That request could not be found."
      );
    }

    const request = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name,
        users.email AS requester_email,
        assigned.name AS assigned_name,
        ratings.rating AS requester_rating,
        ratings.feedback AS rating_feedback,
        ratings.created_at AS rating_created_at,
        ratings.user_id AS rating_user_id
      FROM requests
      JOIN users
        ON users.id = requests.user_id
      LEFT JOIN users AS assigned
        ON assigned.id = requests.assigned_to
      LEFT JOIN ratings
        ON ratings.request_id = requests.id
      WHERE requests.id = ?
    `).get(id);

    if (!request) {
      return renderError(
        res,
        404,
        "Not found",
        "That request could not be found."
      );
    }

    const isAdmin = req.session.user.role === "admin";
    const isStaff = req.session.user.role === "staff";
    const staffSpecialty = req.session.user.specialty;
    const userId = Number(req.session.user.id);

    const isOwner = Number(request.user_id) === userId;
    const isMatchingStaff = isStaff && (
      !staffSpecialty ||
      request.category === staffSpecialty ||
      Number(request.assigned_to) === userId
    );

    if (!isAdmin && !isMatchingStaff && !isOwner) {
      return renderError(
        res,
        403,
        "Access denied",
        "This request belongs to a different maintenance specialization."
      );
    }

    const canViewAll = isAdmin || isMatchingStaff;

    const staff = canViewAll
      ? db.prepare(`
          SELECT id, name, specialty
          FROM users
          WHERE role = 'staff'
          ORDER BY name
        `).all()
      : [];

    const canRate =
      isOwner &&
      request.status === "Completed" &&
      !request.requester_rating;

    res.render("request-details", {
      title: `Request #${request.id}`,
      request,
      staff,
      canRate,
      isOwner
    });
  }
);


// =====================================
// SUBMIT REQUEST RATING
// =====================================

app.post(
  "/requests/:id/rate",
  requireLogin,
  (req, res) => {
    const id = Number(req.params.id);
    const rating = Number(req.body.rating);

    const feedback = String(
      req.body.feedback || ""
    ).trim();

    if (!Number.isInteger(id) || id < 1) {
      req.session.flash = {
        type: "error",
        message: "Invalid request."
      };

      return res.redirect("/requests/mine");
    }

    const request = db.prepare(`
      SELECT
        id,
        user_id,
        status,
        assigned_to
      FROM requests
      WHERE id = ?
    `).get(id);

    if (!request) {
      req.session.flash = {
        type: "error",
        message: "That request could not be found."
      };

      return res.redirect("/requests/mine");
    }

    if (Number(request.user_id) !== Number(req.session.user.id)) {
      return renderError(
        res,
        403,
        "Access denied",
        "You can only rate your own maintenance requests."
      );
    }

    if (request.status !== "Completed") {
      req.session.flash = {
        type: "error",
        message: "You can rate this request after it has been completed."
      };

      return res.redirect(`/requests/${id}`);
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      feedback.length > 1000
    ) {
      req.session.flash = {
        type: "error",
        message:
          "Please choose a rating from 1 to 5. Feedback must be 1,000 characters or fewer."
      };

      return res.redirect(`/requests/${id}`);
    }

    const existingRating = db.prepare(`
      SELECT id
      FROM ratings
      WHERE request_id = ?
    `).get(id);

    if (existingRating) {
      req.session.flash = {
        type: "error",
        message: "You have already rated this request."
      };

      return res.redirect(`/requests/${id}`);
    }

    try {
      db.prepare(`
        INSERT INTO ratings (
          request_id,
          user_id,
          staff_id,
          rating,
          feedback
        )
        VALUES (?, ?, ?, ?, ?)
      `).run(
        id,
        req.session.user.id,
        request.assigned_to || null,
        rating,
        feedback || null
      );

      req.session.flash = {
        type: "success",
        message: "Thank you for rating the maintenance service."
      };

      return res.redirect(`/requests/${id}`);

    } catch (error) {
      if (
        error.code === "SQLITE_CONSTRAINT_UNIQUE" ||
        error.code === "SQLITE_CONSTRAINT_PRIMARYKEY"
      ) {
        req.session.flash = {
          type: "error",
          message: "You have already rated this request."
        };

        return res.redirect(`/requests/${id}`);
      }

      throw error;
    }
  }
);


// =====================================
// UPDATE REQUEST STATUS
// AND UPLOAD COMPLETION PHOTO
// =====================================

app.post(
  "/requests/:id/update",
  requireRole("admin", "staff"),
  requestUpload.single("completion_photo"),
  (req, res) => {
    const id = Number(req.params.id);

    const status = String(req.body.status || "");

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed"
    ];

    const existingRequest = db.prepare(`
      SELECT
        id,
        category,
        assigned_to,
        completion_photo_path
      FROM requests
      WHERE id = ?
    `).get(id);

    if (
      !Number.isInteger(id) ||
      id < 1 ||
      !existingRequest ||
      !allowedStatuses.includes(status)
    ) {
      removeUploadedFile(req.file);

      req.session.flash = {
        type: "error",
        message: "Invalid request or status."
      };

      return res.redirect("/requests/manage");
    }

    // Prevent staff of another trade from updating unrelated requests
    if (
      req.session.user.role === "staff" &&
      req.session.user.specialty &&
      existingRequest.category !== req.session.user.specialty &&
      Number(existingRequest.assigned_to) !== Number(req.session.user.id)
    ) {
      removeUploadedFile(req.file);

      req.session.flash = {
        type: "error",
        message: "You can only update requests assigned to your maintenance specialization."
      };

      return res.redirect("/requests/manage");
    }

    let assignedTo =
      existingRequest.assigned_to || null;

    if (
      Object.prototype.hasOwnProperty.call(
        req.body,
        "assigned_to"
      )
    ) {
      if (req.body.assigned_to === "") {
        assignedTo = null;
      } else {
        assignedTo = Number(req.body.assigned_to);

        const staffMember = db.prepare(`
          SELECT id
          FROM users
          WHERE id = ? AND role = 'staff'
        `).get(assignedTo);

        if (!staffMember) {
          removeUploadedFile(req.file);

          req.session.flash = {
            type: "error",
            message: "Please choose a valid maintenance staff member."
          };

          return res.redirect("/requests/manage");
        }
      }
    }

    const hasExistingCompletionPhoto =
      Boolean(existingRequest.completion_photo_path);

    if (
      status === "Completed" &&
      !req.file &&
      !hasExistingCompletionPhoto
    ) {
      req.session.flash = {
        type: "error",
        message:
          "Please attach a completion photo before marking this request as Completed."
      };

      return res.redirect("/requests/manage");
    }

    const newCompletionPhoto = uploadedPublicPath(
      req.file,
      "requests"
    );

    db.prepare(`
      UPDATE requests
      SET
        status = ?,
        assigned_to = ?,
        completion_photo_path =
          COALESCE(?, completion_photo_path),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      status,
      assignedTo,
      newCompletionPhoto,
      id
    );

    if (
      newCompletionPhoto &&
      existingRequest.completion_photo_path
    ) {
      removePublicUpload(
        existingRequest.completion_photo_path
      );
    }

    req.session.flash = {
      type: "success",
      message:
        status === "Completed"
          ? `Request #${id} was completed with photo evidence.`
          : `Request #${id} was updated.`
    };

    res.redirect("/requests/manage");
  }
);


// =====================================
// ADMIN USER MANAGEMENT
// =====================================

app.get(
  "/admin/users",
  requireRole("admin"),
  (req, res) => {
    const users = db.prepare(`
      SELECT
        id,
        name,
        email,
        role,
        specialty,
        created_at
      FROM users
      ORDER BY created_at DESC
    `).all();

    res.render("users", {
      title: "User management",
      users
    });
  }
);


// =====================================
// REGISTRATION PAGE
// =====================================

app.get("/register", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }

  res.render("register", {
    title: "Create account",
    error: null,
    form: {}
  });
});


// =====================================
// REGISTER REQUESTER (STUDENT / FACULTY) OR STAFF (WITH SPECIALTY)
// =====================================

app.post("/register", (req, res) => {
  const form = {
    name: String(req.body.name || "").trim(),

    email: String(req.body.email || "")
      .trim()
      .toLowerCase(),

    password: String(req.body.password || ""),

    role: String(req.body.role || ""),

    specialty: String(req.body.specialty || "").trim()
  };

  const allowedRoles = [
    "student",
    "faculty",
    "staff"
  ];

  if (
    form.name.length < 2 ||
    form.name.length > 80 ||
    form.password.length < 8 ||
    !allowedRoles.includes(form.role)
  ) {
    return res.status(400).render("register", {
      title: "Create account",
      error:
        "Enter a valid name, choose your account type (Student, Faculty, or Maintenance Staff), and use a password of at least 8 characters.",
      form
    });
  }

  if (form.role === "staff" && !VALID_SPECIALTIES.includes(form.specialty)) {
    return res.status(400).render("register", {
      title: "Create account",
      error: "Please select a valid maintenance specialization for your staff account.",
      form
    });
  }

  if (!validEmail(form.email)) {
    return res.status(400).render("register", {
      title: "Create account",
      error:
        "Only official @my.cspc.edu.ph school email addresses are allowed.",
      form
    });
  }

  const existingUser = db.prepare(`
    SELECT id
    FROM users
    WHERE email = ?
  `).get(form.email);

  if (existingUser) {
    return res.status(409).render("register", {
      title: "Create account",
      error: "An account with that email already exists.",
      form
    });
  }

  const hash = bcrypt.hashSync(form.password, 12);
  const staffSpecialty = form.role === "staff" ? form.specialty : null;

  try {
    db.prepare(`
      INSERT INTO users (
        name,
        email,
        password_hash,
        role,
        specialty
      )
      VALUES (?, ?, ?, ?, ?)
    `).run(
      form.name,
      form.email,
      hash,
      form.role,
      staffSpecialty
    );

  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).render("register", {
        title: "Create account",
        error: "An account with that email already exists.",
        form
      });
    }

    throw error;
  }

  req.session.flash = {
    type: "success",
    message: "Account created. You can now sign in."
  };

  res.redirect("/login");
});


// =====================================
// UPLOAD ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
  const isMulterError =
    error instanceof multer.MulterError;

  const isImageTypeError =
    error.message ===
    "Please upload a JPG, PNG, WEBP, or GIF image.";

  if (isMulterError || isImageTypeError) {
    if (req.session) {
      req.session.flash = {
        type: "error",
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "The image must be 5 MB or smaller."
            : (
                error.message ||
                "The image could not be uploaded."
              )
      };
    }

    let fallback = "/requests/new";

    if (req.path.startsWith("/profile")) {
      fallback = "/profile";

    } else if (
      req.path.startsWith("/requests/") &&
      req.path.endsWith("/update")
    ) {
      fallback = "/requests/manage";
    }

    return res.redirect(fallback);
  }

  next(error);
});


// =====================================
// PAGE NOT FOUND
// =====================================

app.use((req, res) => {
  res.status(404).render("error", {
    title: "Page not found",
    message: "The page you requested does not exist."
  });
});


// =====================================
// GENERAL ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).render("error", {
    title: "Something went wrong",
    message: "An unexpected error occurred. Please try again."
  });
});


// =====================================
// START SERVER
// =====================================

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CampusCare is running on port ${PORT}`);
});