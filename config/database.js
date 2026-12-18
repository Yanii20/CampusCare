const Database = require("better-sqlite3");
const path = require("path");
const bcrypt = require("bcryptjs");

const databasePath =
  process.env.DB_PATH ||
  path.join(__dirname, "..", "campuscare.sqlite");

const db = new Database(databasePath);

if (databasePath !== ":memory:") {
  db.pragma("journal_mode = WAL");
}
db.pragma("foreign_keys = ON");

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

// Default accounts using official @my.cspc.edu.ph school emails.
const seedUsers = [
  {
    name: "Campus Administrator",
    email: "admin@my.cspc.edu.ph",
    password: "Admin123!",
    role: "admin",
    specialty: null
  },
  {
    name: "Electrical Maintenance Staff",
    email: "electrical.staff@my.cspc.edu.ph",
    password: "Staff123!",
    role: "staff",
    specialty: "Electrical"
  },
  {
    name: "Plumbing Maintenance Staff",
    email: "plumbing.staff@my.cspc.edu.ph",
    password: "Staff123!",
    role: "staff",
    specialty: "Plumbing"
  },
  {
    name: "Sample Student",
    email: "student@my.cspc.edu.ph",
    password: "Student123!",
    role: "student",
    specialty: null
  },
  {
    name: "Sample Faculty",
    email: "faculty@my.cspc.edu.ph",
    password: "Faculty123!",
    role: "faculty",
    specialty: null
  }
];

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users
    (name, email, password_hash, role, specialty)
  VALUES (?, ?, ?, ?, ?)
`);

for (const user of seedUsers) {
  insertUser.run(
    user.name,
    user.email,
    bcrypt.hashSync(user.password, 10),
    user.role,
    user.specialty
  );
}

module.exports = db;