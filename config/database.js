
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");

// =====================================
// DATABASE CONNECTION
// =====================================

const DATA_DIR =
  process.env.CAMPUSCARE_DATA_DIR ||
  path.join(__dirname, "..");

fs.mkdirSync(DATA_DIR, { recursive: true });

const DATABASE_PATH = path.join(DATA_DIR, "campuscare.sqlite");

const db = new Database(DATABASE_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// =====================================
// DATABASE TABLES
// =====================================

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (
      role IN ('student', 'faculty', 'staff', 'admin')
    ),
    specialty TEXT,
    profile_photo TEXT,
    phone TEXT,
    department TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'Normal',
    description TEXT NOT NULL,
    photo_path TEXT,
    completion_photo_path TEXT,
    status TEXT NOT NULL DEFAULT 'Pending'
      CHECK (status IN ('Pending', 'In Progress', 'Completed')),
    assigned_to INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS ratings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    staff_id INTEGER,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    feedback TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (staff_id) REFERENCES users(id)
  );
`);

// =====================================
// DATABASE MIGRATIONS
// =====================================

function addColumnIfMissing(table, column, definition) {
  const columns = db.pragma(`table_info(${table})`);

  if (!columns.some(col => col.name === column)) {
    db.exec(`
      ALTER TABLE ${table}
      ADD COLUMN ${column} ${definition}
    `);
  }
}

addColumnIfMissing("users", "specialty", "TEXT");
addColumnIfMissing("users", "profile_photo", "TEXT");
addColumnIfMissing("users", "phone", "TEXT");
addColumnIfMissing("users", "department", "TEXT");

addColumnIfMissing("requests", "photo_path", "TEXT");
addColumnIfMissing("requests", "completion_photo_path", "TEXT");

// =====================================
// DEFAULT ACCOUNTS
// =====================================

// Passwords are supplied through environment variables.
// Never hardcode account passwords in this file.

const seedUsers = [
  {
    name: "Campus Administrator",
    email: "admin@my.cspc.edu.ph",
    password: process.env.SEED_ADMIN_PASSWORD,
    role: "admin",
    specialty: null
  },
  {
    name: "Electrical Maintenance Staff",
    email: "electrical.staff@my.cspc.edu.ph",
    password: process.env.SEED_ELECTRICAL_PASSWORD,
    role: "staff",
    specialty: "Electrical"
  },
  {
    name: "Plumbing Maintenance Staff",
    email: "plumbing.staff@my.cspc.edu.ph",
    password: process.env.SEED_PLUMBING_PASSWORD,
    role: "staff",
    specialty: "Plumbing"
  },
  {
    name: "Sample Student",
    email: "student@my.cspc.edu.ph",
    password: process.env.SEED_STUDENT_PASSWORD,
    role: "student",
    specialty: null
  },
  {
    name: "Sample Faculty",
    email: "faculty@my.cspc.edu.ph",
    password: process.env.SEED_FACULTY_PASSWORD,
    role: "faculty",
    specialty: null
  }
];

// =====================================
// INSERT DEFAULT ACCOUNTS
// =====================================

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users
    (name, email, password_hash, role, specialty)
  VALUES (?, ?, ?, ?, ?)
`);

for (const user of seedUsers) {
  // Skip accounts without configured passwords.
  if (!user.password) continue;

  insertUser.run(
    user.name,
    user.email,
    bcrypt.hashSync(user.password, 10),
    user.role,
    user.specialty
  );
}

// =====================================
// EXPORT DATABASE
// =====================================

module.exports = db;
