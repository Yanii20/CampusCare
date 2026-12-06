
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const db = require("./config/database");

const app = express();
const PORT = process.env.PORT || 3000;

const PUBLIC_DIR = path.join(__dirname, "public");
const PROFILE_UPLOAD_DIR = path.join(PUBLIC_DIR, "uploads", "profiles");
const REQUEST_UPLOAD_DIR = path.join(PUBLIC_DIR, "uploads", "requests");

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

fs.mkdirSync(PROFILE_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(REQUEST_UPLOAD_DIR, { recursive: true });

// =====================================
// DATABASE MIGRATION
// Add completion photo support safely.
// Existing request data is preserved.
// =====================================

const requestColumns = db.pragma("table_info(requests)");

if (
  !requestColumns.some(
    column => column.name === "completion_photo_path"
  )
) {
  db.exec(`
    ALTER TABLE requests
    ADD COLUMN completion_photo_path TEXT
  `);
}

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
      new Error(
        "Please upload a JPG, PNG, WEBP, or GIF image."
      )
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

      callback(
        null,
        `${Date.now()}-${crypto.randomBytes(12).toString("hex")}${extension}`
      );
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
// EXPRESS CONFIGURATION
// =====================================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(PUBLIC_DIR));

app.use(
  session({
    secret:
      process.env.SESSION_SECRET ||
      "development-only-change-this-secret",

    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      sameSite: "lax",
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
        message:
          "You do not have permission to access this page."
      });
    }

    next();
  };
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function renderError(res, status, title, message) {
  return res.status(status).render("error", {
    title,
    message
  });
}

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

  const account = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email);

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
      department: String(req.body.department || "").trim()
    };

    const currentProfile = db.prepare(`
      SELECT
        id,
        name,
        email,
        role,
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
          "Please enter a valid name and email. Phone and department must be within their length limits."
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
      removePublicUpload(
        currentProfile.profile_photo
      );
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

    const account = db
      .prepare(
        "SELECT password_hash FROM users WHERE id = ?"
      )
      .get(req.session.user.id);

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
        message:
          "Your new password must be at least 8 characters long."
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

    const passwordHash = bcrypt.hashSync(
      newPassword,
      12
    );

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
// DASHBOARD
// =====================================

app.get("/dashboard", requireLogin, (req, res) => {
  const isAdmin =
    req.session.user.role === "admin";

  const isStaff =
    req.session.user.role === "staff";

  const canManage = isAdmin || isStaff;
  const userId = req.session.user.id;

  function countRequests(status = null) {
    if (canManage) {
      if (!status) {
        return db.prepare(
          "SELECT COUNT(*) AS n FROM requests"
        ).get().n;
      }

      return db.prepare(
        "SELECT COUNT(*) AS n FROM requests WHERE status = ?"
      ).get(status).n;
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

  const recent = canManage
    ? db.prepare(`
        SELECT
          requests.*,
          users.name AS requester_name
        FROM requests
        JOIN users
          ON users.id = requests.user_id
        ORDER BY requests.created_at DESC
        LIMIT 6
      `).all()

    : db.prepare(`
        SELECT
          requests.*,
          users.name AS requester_name
        FROM requests
        JOIN users
          ON users.id = requests.user_id
        WHERE requests.user_id = ?
        ORDER BY requests.created_at DESC
        LIMIT 6
      `).all(userId);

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
    const counts = {
      total: db.prepare(
        "SELECT COUNT(*) AS n FROM requests"
      ).get().n,

      pending: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        WHERE status = 'Pending'
      `).get().n,

      progress: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        WHERE status = 'In Progress'
      `).get().n,

      completed: db.prepare(`
        SELECT COUNT(*) AS n
        FROM requests
        WHERE status = 'Completed'
      `).get().n
    };

    const requests = db.prepare(`
      SELECT
        requests.*,
        users.name AS requester_name,
        ratings.rating AS requester_rating,
        ratings.feedback AS rating_feedback
      FROM requests
      JOIN users
        ON users.id = requests.user_id
      LEFT JOIN ratings
        ON ratings.request_id = requests.id
      ORDER BY requests.created_at DESC
    `).all();

    res.render("reports", {
      title: "Reports",
      counts,
      requests
    });
  }
);

// =====================================
// CREATE MAINTENANCE REQUEST
// Requester = student or faculty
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
      priority: String(
        req.body.priority || "Normal"
      ),
      description: String(
        req.body.description || ""
      ).trim()
    };

    const categories = [
      "Electrical",
      "Plumbing",
      "Furniture",
      "Air Conditioning",
      "Cleaning",
      "Other"
    ];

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
      !categories.includes(form.category) ||
      !priorities.includes(form.priority)
    ) {
      removeUploadedFile(req.file);

      return res.status(400).render("new-request", {
        title: "New request",
        error:
          "Please check the field values and length limits.",
        form
      });
    }

    const photoPath = uploadedPublicPath(
      req.file,
      "requests"
    );

    const result = db.prepare(`
      INSERT INTO requests (
        user_id,
        title,
        category,
        location,
        priority,
        description,
        status,
        photo_path
      )
      VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)
    `).run(
      req.session.user.id,
      form.title,
      form.category,
      form.location,
      form.priority,
      form.description,
      photoPath
    );

    req.session.flash = {
      type: "success",
      message:
        `Request #${result.lastInsertRowid} was submitted.`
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
        ratings.feedback AS rating_feedback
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
// MANAGE MAINTENANCE REQUESTS
// =====================================

app.get(
  "/requests/manage",
  requireRole("admin", "staff"),
  (req, res) => {
    const status = String(req.query.status || "");

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed"
    ];

    const baseQuery = `
      SELECT
        requests.*,
        users.name AS requester_name,
        ratings.rating AS requester_rating,
        ratings.feedback AS rating_feedback
      FROM requests
      JOIN users
        ON users.id = requests.user_id
      LEFT JOIN ratings
        ON ratings.request_id = requests.id
    `;

    const requests = allowedStatuses.includes(status)
      ? db.prepare(`
          ${baseQuery}
          WHERE requests.status = ?
          ORDER BY requests.created_at DESC
        `).all(status)

      : db.prepare(`
          ${baseQuery}
          ORDER BY requests.created_at DESC
        `).all();

    const staff = db.prepare(`
      SELECT id, name
      FROM users
      WHERE role = 'staff'
      ORDER BY name
    `).all();

    res.render("manage-requests", {
      title: "Manage requests",
      requests,
      staff,
      selectedStatus: status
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

    const canViewAll = [
      "admin",
      "staff"
    ].includes(req.session.user.role);

    const isOwner =
      request.user_id === req.session.user.id;

    if (!canViewAll && !isOwner) {
      return renderError(
        res,
        403,
        "Access denied",
        "You can only view your own requests."
      );
    }

    const canRate =
      isOwner &&
      request.status === "Completed" &&
      !request.requester_rating;

    res.render("request-details", {
      title: `Request #${request.id}`,
      request,
      canRate,
      isOwner
    });
  }
);

// =====================================
// SUBMIT REQUEST RATING
// Only the requester can rate their own
// completed request, once.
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

    if (request.user_id !== req.session.user.id) {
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
        message:
          "You can rate this request after it has been completed."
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
      message:
        "Thank you for rating the maintenance service."
    };

    res.redirect(`/requests/${id}`);
  }
);

// =====================================
// UPDATE REQUEST STATUS + COMPLETION PHOTO
// Staff/admin can upload proof of completed work.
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

    // Preserve the existing assigned staff member
    // unless a new assignment was submitted.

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
            message:
              "Please choose a valid maintenance staff member."
          };

          return res.redirect("/requests/manage");
        }
      }
    }

    // Require a completion photo before completing.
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

    // Save the newly uploaded completion photo separately
    // from the original requester photo.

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
  res.render("register", {
    title: "Create account",
    error: null,
    form: {}
  });
});

// =====================================
// REGISTER REQUESTER OR STAFF
// =====================================

app.post("/register", (req, res) => {
  const form = {
    name: String(req.body.name || "").trim(),

    email: String(req.body.email || "")
      .trim()
      .toLowerCase(),

    password: String(req.body.password || ""),
    role: String(req.body.role || "")
  };

  // Requester uses "student" internally.
  // Maintenance Staff uses "staff".

  const allowedRoles = [
    "student",
    "staff"
  ];

  if (
    form.name.length < 2 ||
    form.name.length > 80 ||
    !validEmail(form.email) ||
    form.password.length < 8 ||
    !allowedRoles.includes(form.role)
  ) {
    return res.status(400).render("register", {
      title: "Create account",

      error:
        "Enter a valid name and email, choose Requester or Maintenance Staff, and use a password of at least 8 characters.",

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
      error:
        "An account with that email already exists.",
      form
    });
  }

  const hash = bcrypt.hashSync(
    form.password,
    12
  );

  db.prepare(`
    INSERT INTO users (
      name,
      email,
      password_hash,
      role
    )
    VALUES (?, ?, ?, ?)
  `).run(
    form.name,
    form.email,
    hash,
    form.role
  );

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
  if (
    error instanceof multer.MulterError ||
    error.message ===
      "Please upload a JPG, PNG, WEBP, or GIF image."
  ) {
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

    let fallback = "/requests/new";

    if (req.path.startsWith("/profile")) {
      fallback = "/profile";
    } else if (req.path.startsWith("/requests/") &&
               req.path.endsWith("/update")) {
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
    message:
      "The page you requested does not exist."
  });
});

// =====================================
// GENERAL ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).render("error", {
    title: "Something went wrong",
    message:
      "An unexpected error occurred. Please try again."
  });
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
  console.log(
    `CampusCare is running at http://localhost:${PORT}`
  );
});
