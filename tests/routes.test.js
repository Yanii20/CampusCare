
import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Use a separate in-memory database for testing.
process.env.DB_PATH = ":memory:";
process.env.SESSION_SECRET = "campuscare-test-secret";

const db = require("../config/database");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const app = require("../app");

// Create test accounts.
const passwordHash = bcrypt.hashSync("TestPassword123", 10);

const studentA = db.prepare(`
  INSERT INTO users (name, email, password_hash, role)
  VALUES (?, ?, ?, ?)
`).run(
  "Student A",
  "student.a@my.cspc.edu.ph",
  passwordHash,
  "student"
);

const studentB = db.prepare(`
  INSERT INTO users (name, email, password_hash, role)
  VALUES (?, ?, ?, ?)
`).run(
  "Student B",
  "student.b@my.cspc.edu.ph",
  passwordHash,
  "student"
);

// Create a maintenance request owned by Student A.
const requestA = db.prepare(`
  INSERT INTO requests (
    user_id, title, category, location, description
  )
  VALUES (?, ?, ?, ?, ?)
`).run(
  studentA.lastInsertRowid,
  "Test Maintenance Request",
  "Electrical",
  "Test Building",
  "Test request for ownership verification."
);

describe("CampusCare Routes", () => {

  it("should display the login page", async () => {
    const response = await request(app).get("/login");
    expect(response.status).toBe(200);
  });

  it("should redirect unauthenticated users to login from the home page", async () => {
    const response = await request(app).get("/");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  it("should display the registration page", async () => {
    const response = await request(app).get("/register");
    expect(response.status).toBe(200);
  });

  it("should prevent unauthenticated users from accessing the dashboard", async () => {
    const response = await request(app).get("/dashboard");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  it("should reject login with missing credentials", async () => {
    const response = await request(app)
      .post("/login")
      .type("form")
      .send({ email: "", password: "" });

    expect(response.status).toBe(400);
  });

  it("should prevent unauthenticated users from logging out", async () => {
    const response = await request(app).post("/logout");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  it("should prevent a student from viewing another student's request", async () => {
    const studentBAgent = request.agent(app);

    // Log in as Student B.
    const loginResponse = await studentBAgent
      .post("/login")
      .type("form")
      .send({
        email: "student.b@my.cspc.edu.ph",
        password: "TestPassword123"
      });

    expect(loginResponse.status).toBe(302);

    // Attempt to access Student A's request.
    const response = await studentBAgent
      .get(`/requests/${requestA.lastInsertRowid}`);

    expect(response.status).toBe(403);
  });

  it("should prevent students from accessing admin user management", async () => {
  const studentAgent = request.agent(app);

  // Log in as Student B.
  const loginResponse = await studentAgent
    .post("/login")
    .type("form")
    .send({
      email: "student.b@my.cspc.edu.ph",
      password: "TestPassword123"
    });

  expect(loginResponse.status).toBe(302);

  // Attempt to access the admin-only page.
  const response = await studentAgent.get("/admin/users");

  expect(response.status).toBe(403);
});

});
