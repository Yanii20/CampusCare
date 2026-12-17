# CampusCare — Campus Maintenance Request System

A full-stack Node.js, Express, and SQLite web application for submitting, automatically routing, tracking, and managing campus maintenance requests at `Camarines Sur Polytechnic Colleges (CSPC)`. Built as a team midterm project for the Campus System course.

---

## Table of Contents
1. [Project Description](#project-description)
2. [Team Members](#team-members)
3. [Users, Stakeholders & Roles](#users-stakeholders--roles)
4. [Key Features](#key-features)
5. [Tech Stack & Architecture](#tech-stack--architecture)
6. [Requirements](#requirements)
7. [Installation & Local Setup](#installation--local-setup)
8. [Environment Variables](#environment-variables)
9. [Database Schema & Seeding](#database-schema--seeding)
10. [Demo Accounts](#demo-accounts)
11. [Main Use Cases](#main-use-cases)
12. [Complete Routes Reference](#complete-routes-reference)
13. [Security & Data Handling](#security--data-handling)
14. [Project Structure](#project-structure)
15. [Git & GitHub Collaboration Workflow](#git--github-collaboration-workflow)
16. [Testing Checklist](#testing-checklist)
17. [Troubleshooting Common Issues](#troubleshooting-common-issues)
18. [Known Limitations](#known-limitations)
19. [AI Assistance Disclosure](#ai-assistance-disclosure)
20. [License](#license)

---

## Project Description

`CampusCare` is a centralized, browser-based Campus Maintenance Request Management System built to replace informal and paper-based facility reporting at `Camarines Sur Polytechnic Colleges (CSPC)`. It connects students, faculty members, specialized maintenance staff, and campus administrators inside one structured workflow.

Through the portal, students and faculty can submit detailed maintenance reports specifying the issue title, maintenance category, exact campus location, priority level, written description, and an optional photo of the problem. Instead of leaving every ticket in a single unorganized queue, CampusCare `automatically routes each new request to the matching Maintenance Staff specialist` based on trade category (`Electrical`, `Plumbing`, `Furniture`, `Air Conditioning`, `Cleaning`, or `Other`) while balancing workload by assigning the ticket to the specialist with the fewest active (non-completed) requests.

Maintenance staff log in to view requests scoped strictly to their trade (or directly assigned to them), update progress from `Pending` → `In Progress` → `Completed`, and upload `mandatory completion proof photos` before marking any job as resolved. Once resolved, the original requester can submit a 1–5 star service rating and written feedback. Administrators retain campus-wide visibility over every category, report summary, and registered user account.

---

## Team Members

| Name | Role / Contribution |
| :--- | :--- |
| `Jillian Mae G. Relleve` | Update with verified contributions (e.g., backend routing, auth, UI, docs) |
| `Euniece I. Tanay` | Update with verified contributions (e.g., testing, frontend views, database) |
| `Russel Jade Tabornal` | Update with verified contributions (e.g., layout, styling, QA, reviews) |

---

## Users, Stakeholders & Roles

- `Students & Faculty (Requesters):` Submit maintenance requests for classrooms, offices, and shared campus facilities; attach issue photos; monitor real-time ticket progress; and rate completed repairs.
- `Maintenance Staff (Specialists):` Register under a specific maintenance trade, receive automatically routed requests matching their specialization, update ticket statuses, and upload required photo evidence upon completion.
- `Campus Administrators:` Oversee all maintenance requests across every trade, reassign tickets between staff members when needed, review campus-wide reports and feedback ratings, and view all registered user accounts.
- Campus Community & Leadership:` Benefit from faster issue resolution, clearer accountability, and documented repair proof across campus facilities.

### Role Permissions Matrix

| Capability | Student / Faculty | Maintenance Staff | Admin |
| :--- | :---: | :---: | :---: |
| Register via `/register` | Yes (Student or Faculty) | Yes (with specialty) | Seeded only |
| Log in with `@my.cspc.edu.ph` | Yes | Yes | Yes |
| Edit own profile, avatar & password | Yes | Yes | Yes |
| Submit new maintenance request with photo | Yes | No | No |
| View own submitted requests | Yes | — | — |
| Rate a completed request (1–5 stars) | Yes (owner only) | No | No |
| View/manage requests matching specialty | No | Yes | All categories |
| Reassign tickets & update statuses | No | Yes (scoped) | Yes (all) |
| Upload mandatory completion proof photo | No | Yes | Yes |
| View `/reports` analytics & feedback | No | Yes (scoped) | Yes (all) |
| View `/admin/users` account list | No | No | Yes |

---

## Key Features

- `Institutional CSPC Authentication:` Enforces official `@my.cspc.edu.ph` email addresses on registration, login, and profile updates with server-side regex validation, `express-session` authentication, and `bcryptjs` password hashing.
- `Conditional Registration Workflow:`
  - Selecting `Requester` dynamically reveals a sub-selector for `Student` or `Faculty`.
  - Selecting `Maintenance Staff` dynamically reveals a trade specialization dropdown (`Electrical`, `Plumbing`, `Furniture`, `Air Conditioning`, `Cleaning`, or `Other`).
- `Automatic Specialist Routing & Load Balancing:` New tickets are automatically matched to the staff member with the corresponding `specialty` who currently has the lowest count of active (non-completed) requests.
- `Specialization-Scoped Queues:` Maintenance staff only see and update requests belonging to their specialization or directly assigned to them on both `/dashboard` and `/requests/manage`. Administrators can view and manage all requests.
- `Authenticated Image Uploads (Multer):` Supports image attachments up to `5 MB` (JPG, PNG, WEBP, GIF) for:
  - Optional issue photos when submitting a new request.
  - `Mandatory completion proof photos` required before marking a request as `Completed`.
  - User profile avatars shown in the top-right header and profile page.
- `Service Ratings & Feedback:` Once a request is marked `Completed`, the original requester can submit a 1–5 star rating and optional feedback comment (up to 1,000 characters). Ratings are limited to one per request and appear on both ticket details and `/reports`.
- `Reports Summary:` Staff and administrators can review status totals (`Total`, `Pending`, `In Progress`, `Completed`) alongside submitted requester ratings and feedback.
- `Responsive Layout & Top-Right Profile Modal:` Features a clean sidebar navigation layout with a circular avatar button in the top-right corner that opens a centered modal card displaying account details, role badge, department, phone number, `Edit My Profile`, and `Log out`.
- `Clean Login Form Reset:` Prevents stale browser autofill from cluttering the login screen when signing out or navigating back.
- `Persistent SQLite Storage` with Auto-Migration: Initializes tables, safely adds missing columns on startup, and seeds local demo accounts automatically via `better-sqlite3`.

---

## Tech Stack & Architecture

- Runtime & Framework: Node.js, Express.js
- Session Management: `express-session` (with `httpOnly` and `sameSite: "lax"` cookies)
- Database:** SQLite via `better-sqlite3` (WAL mode and foreign keys enabled)
- Templating & UI: EJS (Embedded JavaScript), HTML5, CSS3 (Responsive layout)
- File Upload Handling: `multer` (disk storage with MIME type, extension, and size validation)
- Password Hashing: `bcryptjs`
- Configuration: `dotenv`

CampusCare uses a classic server-rendered MVC-inspired structure:
1. `config/database.js` manages the SQLite connection, schema creation, idempotent column migrations, and demo account seeding.
2. `app.js` configures Express middleware, Multer storage, authentication/RBAC guards, automatic specialist routing, and all route handlers.
3. `views/ renders EJS templates with escaped output (`<%= ... %>`) to prevent XSS, sharing layout and navigation through `views/partials/header.ejs` and `views/partials/footer.ejs`.
4. `public/` serves static CSS stylesheets and uploaded image assets (`public/uploads/profiles` and `public/uploads/requests`).

---

## Requirements

- Node.js (LTS version recommended, v18+ or v20+)
- npm (included with Node.js)
- Git (for cloning and team collaboration)
- A modern web browser (Chrome, Edge, Firefox)

---

## Installation & Local Setup

1. Clone the repository:
   ```bash
   git clone [https://github.com/Yanii20/CampusCare.git](https://github.com/Yanii20/CampusCare.git)
   cd CampusCare