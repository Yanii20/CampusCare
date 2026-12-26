# CampusCare — Campus Maintenance Request System

CampusCare is a browser-based campus maintenance request management system developed for **Camarines Sur Polytechnic Colleges (CSPC)**. It provides a centralized process for reporting facility concerns, routing requests to maintenance personnel, monitoring progress, and reviewing completed work.

The application is built with **Node.js, Express.js, EJS, and SQLite**. It supports student and faculty requesters, maintenance staff, and campus administrators through role-based access.

**Repository:** [Yanii20/CampusCare](https://github.com/Yanii20/CampusCare)  
**Deployment URL (provided by the project team; availability may vary):** [CampusCare on Railway](https://campuscare-production-d574dacf.up.railway.app)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Objectives](#2-objectives)
3. [Users, Stakeholders, and Roles](#3-users-stakeholders-and-roles)
4. [Key Features](#4-key-features)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture](#6-system-architecture)
7. [Requirements](#7-requirements)
8. [Installation and Local Setup](#8-installation-and-local-setup)
9. [Environment Variables](#9-environment-variables)
10. [Database Schema and Initialization](#10-database-schema-and-initialization)
11. [Demo Accounts](#11-demo-accounts)
12. [Main System Workflows](#12-main-system-workflows)
13. [Routes Reference](#13-routes-reference)
14. [Security and Data Handling](#14-security-and-data-handling)
15. [Project Structure](#15-project-structure)
16. [Running and Testing](#16-running-and-testing)
17. [Git and GitHub Collaboration](#17-git-and-github-collaboration)
18. [Troubleshooting](#18-troubleshooting)
19. [Known Limitations](#19-known-limitations)
20. [AI Assistance Disclosure](#20-ai-assistance-disclosure)
21. [Team Members](#21-team-members)
22. [License](#22-license)

---

## 1. Project Overview

CampusCare is designed to improve how campus maintenance concerns are reported and handled. Informal reporting methods can make it difficult to organize requests, identify responsible personnel, and monitor whether a reported issue has been resolved.

CampusCare provides a single portal where students and faculty members can submit maintenance requests with an issue title, category, location, priority, description, and optional photo. The system assigns new requests to a maintenance staff member whose specialization matches the selected category. When multiple staff members share that specialization, the system considers their active workload and selects the staff member with the fewest active assigned requests.

Maintenance staff can view requests related to their specialization or directly assigned to them, update request statuses, and provide photo evidence before marking work as completed. The original requester can then rate the completed service and leave feedback. Administrators can review requests across the system, manage assignments, and view user and report information.

### Project Scope

The current application includes:

- Account registration and login using CSPC institutional email addresses.
- Separate access for students, faculty, maintenance staff, and administrators.
- Maintenance request submission and request history.
- Automatic specialist assignment based on category and active workload.
- Request status management and completion photo evidence.
- Requester ratings and written feedback.
- Role-scoped dashboards and reports.
- Administrator access to the registered user list.

---

## 2. Objectives

CampusCare aims to:

1. Provide a centralized way to submit campus maintenance concerns.
2. Organize requests according to maintenance categories and specialties.
3. Help distribute requests among available staff members using active request counts.
4. Allow requesters to monitor the status of their submitted concerns.
5. Require photo evidence when a maintenance request is marked as completed.
6. Provide a feedback mechanism for requesters after service completion.
7. Give administrators an overview of maintenance activity and registered accounts.

---

## 3. Users, Stakeholders, and Roles

### Students and Faculty — Requesters

Students and faculty members can:

- Register and sign in using an official `@my.cspc.edu.ph` email address.
- Submit maintenance requests.
- Select a maintenance category, location, and priority.
- Attach an optional photo of the reported issue.
- View their own submitted requests and their current status.
- Rate a completed request and provide feedback.

### Maintenance Staff — Specialists

Maintenance staff can:

- Register with a maintenance specialization.
- View requests matching their specialization or assigned directly to them.
- Update request status.
- Upload completion photo evidence.
- View reports within their applicable request scope.

### Campus Administrators

Administrators can:

- View requests across maintenance categories.
- Manage request assignments and statuses.
- Upload completion photo evidence.
- View campus-wide reports and feedback.
- View the registered user list.

Administrator accounts are seeded by the application rather than created through the public registration form.

### Role Permissions Matrix

| Capability | Student / Faculty | Maintenance Staff | Administrator |
|---|:---:|:---:|:---:|
| Register an account | Yes | Yes, with specialty | No; seeded account |
| Sign in using CSPC email | Yes | Yes | Yes |
| View and update own profile | Yes | Yes | Yes |
| Change own password | Yes | Yes | Yes |
| Submit maintenance requests | Yes | No | No |
| View own submitted requests | Yes | — | — |
| Rate own completed requests | Yes | No | No |
| View and manage applicable requests | No | Specialty/assignment scoped | All |
| Reassign requests | No | Available through request management, subject to staff scope | Yes |
| Update request status | No | Applicable requests | All |
| Upload completion photo | No | Yes | Yes |
| View reports | No | Scoped reports | Campus-wide reports |
| View registered user list | No | No | Yes |

---

## 4. Key Features

### CSPC Institutional Email Validation

Registration, login, and profile updates validate that the email address uses the official `@my.cspc.edu.ph` domain.

### Role-Based Registration

The registration form supports three public account roles:

- Student
- Faculty
- Maintenance Staff

Maintenance staff must select a valid specialization. Administrator accounts are created through database seeding.

### Automatic Specialist Assignment

When a requester submits a maintenance concern, CampusCare looks for staff members whose specialization matches the request category. It assigns the request to the matching staff member with the lowest number of active, non-completed assigned requests. If no matching specialist is available, the request can still be submitted without an automatic staff assignment.

### Request Tracking

Requesters can view their own submissions. Maintenance staff and administrators can access the request management area according to their permissions.

The supported request statuses are:

- `Pending`
- `In Progress`
- `Completed`

### Photo Attachments

The application supports image uploads for:

- Optional photos attached to a new maintenance request.
- Profile photos.
- Completion evidence attached when a request is marked as completed.

The upload configuration accepts JPG/JPEG, PNG, WEBP, and GIF files, with a maximum size of **5 MB per image**.

### Ratings and Feedback

After a request is completed, its original requester can submit a rating from 1 to 5 and an optional feedback comment. Feedback is limited to 1,000 characters, and the database allows one rating per request.

### Dashboards and Reports

Dashboards display request totals and status counts. Administrators can view system-wide information, while maintenance staff see information limited by their applicable specialty or assignments.

### Profile Management

Signed-in users can view and update profile information, including their name, CSPC email address, phone number, department, and profile photo. Users can also change their password after providing their current password.

---

## 5. Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Runtime | Node.js | Runs the server-side JavaScript application |
| Web framework | Express.js | Handles routes, middleware, and HTTP requests |
| View engine | EJS | Renders server-side HTML pages |
| Frontend | HTML5 and CSS3 | Builds the user interface and responsive layouts |
| Database | SQLite | Stores user, request, and rating information |
| Database library | better-sqlite3 | Connects the application to SQLite |
| Authentication sessions | express-session | Maintains signed-in user sessions |
| Password hashing | bcryptjs | Hashes and verifies user passwords |
| File uploads | Multer | Handles image uploads |
| Environment configuration | dotenv | Loads settings from the `.env` file |
| Testing | Vitest and Supertest | Runs automated tests and HTTP-level test requests |
| Development utility | Nodemon | Restarts the server when files change during development |

---

## 6. System Architecture

CampusCare follows a server-rendered, MVC-inspired structure.

1. **Browser / Presentation Layer** — Users interact with pages rendered from EJS templates and styled with CSS.
2. **Application Layer** — Express handles routes, form submissions, authentication checks, role permissions, request assignment, and file uploads.
3. **Data Layer** — `better-sqlite3` reads and writes records in the SQLite database.
4. **File Storage** — Uploaded profile and request images are stored under the `public/uploads/` directory and served as static files.

### Main Application Files

- `server.js` loads environment settings and starts the HTTP server.
- `app.js` configures Express, sessions, uploads, authentication, authorization, and application routes.
- `config/database.js` creates the SQLite connection, initializes tables, applies supported column additions, and inserts demo accounts.
- `utils/validation.js` contains email validation used by the application.
- `views/` contains the EJS page templates and shared partials.
- `public/` contains static assets and uploaded images.

---

## 7. Requirements

Before running CampusCare locally, install:

- **Node.js:** Use a currently supported Node.js LTS release. Node.js 20 or newer is recommended.
- **npm:** Included with Node.js.
- **Git:** Required to clone the repository.
- **Code editor:** Visual Studio Code or another editor.
- **Web browser:** A modern version of Chrome, Microsoft Edge, or Firefox.

Check that Node.js and npm are available:

```bash
node -v
npm -v
```

If either command is not recognized, install or repair the Node.js installation and reopen the terminal.

---

## 8. Installation and Local Setup

### Step 1 — Clone the repository

Open a terminal and run:

```bash
git clone https://github.com/Yanii20/CampusCare.git
cd CampusCare
```

### Step 2 — Install dependencies

```bash
npm install
```

This installs the packages listed in `package.json`.

### Step 3 — Create the environment file

Copy the example environment file.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux / Git Bash:**

```bash
cp .env.example .env
```

Open `.env` and replace the example session secret with a long, private random value.

### Step 4 — Start the development server

```bash
npm run dev
```

Nodemon starts the application through `server.js` and restarts it when watched files change.

### Step 5 — Open CampusCare

Visit:

```text
http://localhost:3000
```

The root page redirects signed-out visitors to the login page and signed-in users to the dashboard.

### Step 6 — Run the production-style local command

To start the application without Nodemon:

```bash
npm start
```

The SQLite database is initialized by the application when the database module is loaded. The default database file is `campuscare.sqlite` in the project root unless `DB_PATH` is configured.

---

## 9. Environment Variables

Create a `.env` file in the project root. The repository provides `.env.example` as a starting point.

| Variable | Required | Description |
|---|:---:|---|
| `PORT` | No | Port used by the server. Defaults to `3000`. |
| `SESSION_SECRET` | Yes | Secret used by Express Session to sign the session identifier cookie. |
| `DB_PATH` | No | Optional custom path for the SQLite database file. If omitted, the application uses `campuscare.sqlite` in the project root. |
| `NODE_ENV` | No | Set to `production` in a production environment. The session cookie is configured as secure when this value is `production`. |

Example:

```env
PORT=3000
SESSION_SECRET=replace-this-with-a-long-random-secret
```

`DB_PATH` is optional and is supported by the database configuration. Add it only when a custom database location is needed.

**Important:**

- Do not commit your actual `.env` file.
- Do not share your session secret or production credentials.
- Use a strong, unique session secret outside local development.
- Keep `.env.example` free of real passwords, tokens, and private values.

---

## 10. Database Schema and Initialization

CampusCare uses SQLite through `better-sqlite3`.

### Database Location

By default, the database file is:

```text
campuscare.sqlite
```

It is created in the project root. To use another location, configure `DB_PATH` in `.env`.

### Database Initialization

When the application loads the database module, it:

1. Opens the configured SQLite database.
2. Enables SQLite write-ahead logging (WAL) for file-backed databases.
3. Enables foreign-key enforcement.
4. Creates the main tables if they do not exist.
5. Adds supported columns that may be missing from an existing database.
6. Inserts the built-in demo accounts if their email addresses are not already present.

The application does not require a separate database server or a manual SQL import for the default local setup.

### Main Tables

#### `users`

Stores account and profile information.

| Column | Description |
|---|---|
| `id` | Primary key |
| `name` | User's display name |
| `email` | Unique CSPC email address |
| `password_hash` | Hashed password |
| `role` | `student`, `faculty`, `staff`, or `admin` |
| `specialty` | Maintenance staff specialization, when applicable |
| `profile_photo` | Stored profile image path |
| `phone` | Optional phone number |
| `department` | Optional department |
| `created_at` | Account creation timestamp |

#### `requests`

Stores maintenance requests.

| Column | Description |
|---|---|
| `id` | Primary key |
| `user_id` | Requester's user ID |
| `title` | Request title |
| `category` | Maintenance category |
| `location` | Reported campus location |
| `priority` | `Low`, `Normal`, `High`, or `Urgent` |
| `description` | Description of the maintenance concern |
| `photo_path` | Optional issue photo path |
| `completion_photo_path` | Completion evidence photo path |
| `status` | `Pending`, `In Progress`, or `Completed` |
| `assigned_to` | Assigned maintenance staff user ID, when assigned |
| `created_at` | Request creation timestamp |
| `updated_at` | Last request update timestamp |

#### `ratings`

Stores requester ratings and feedback.

| Column | Description |
|---|---|
| `id` | Primary key |
| `request_id` | Unique request being rated |
| `user_id` | Requester who submitted the rating |
| `staff_id` | Assigned staff member, when available |
| `rating` | Integer from 1 to 5 |
| `feedback` | Optional written feedback |
| `created_at` | Rating submission timestamp |

The database uses foreign keys to connect requests and ratings to user records. A request can have only one rating because `request_id` is unique in the ratings table.

---

## 11. Demo Accounts

The database configuration seeds the following local demonstration accounts when they do not already exist.

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@my.cspc.edu.ph` | `Admin123!` |
| Electrical Maintenance Staff | `electrical.staff@my.cspc.edu.ph` | `Staff123!` |
| Plumbing Maintenance Staff | `plumbing.staff@my.cspc.edu.ph` | `Staff123!` |
| Student | `student@my.cspc.edu.ph` | `Student123!` |
| Faculty | `faculty@my.cspc.edu.ph` | `Faculty123!` |

**Demo-account safety notice:** These credentials are intended only for local demonstration and testing. Do not use the seeded passwords for real accounts or expose them as production credentials. Change or remove demonstration accounts before any real-world deployment.

The seed process uses insert-if-not-present behavior. If an account with the same email already exists, the existing account is not overwritten by the seed operation.

---

## 12. Main System Workflows

### A. Account Registration and Login

1. A visitor opens the registration page.
2. The visitor enters a name, CSPC email address, password, and account role.
3. A maintenance staff registrant must also select a valid specialty.
4. The server validates the submitted information and checks for an existing email.
5. The password is hashed before the new account is stored.
6. The user can sign in through the login page.

Public registration supports Student, Faculty, and Maintenance Staff roles. Administrator accounts are seeded.

### B. Submitting a Maintenance Request

1. A student or faculty member signs in.
2. The requester opens the new request page.
3. The requester enters the issue title, category, location, priority, and description.
4. The requester may attach an issue photo.
5. The server validates the submitted fields and optional image.
6. CampusCare searches for staff whose specialty matches the selected category.
7. If matching staff members are available, the system selects the one with the fewest active assigned requests.
8. The request is saved with the `Pending` status.
9. The requester can view the submission in My Requests.

### C. Managing a Maintenance Request

1. A maintenance staff member or administrator signs in.
2. The user opens the request management page.
3. Maintenance staff see requests matching their specialty or directly assigned to them; administrators can manage all requests.
4. The authorized user selects an allowed status.
5. If the request is being marked `Completed`, a completion photo must be available.
6. The system saves the status, assignment, and completion photo information.

### D. Rating a Completed Request

1. The requester opens one of their completed requests.
2. The requester selects a rating from 1 to 5.
3. The requester may enter feedback of up to 1,000 characters.
4. The server checks request ownership, completion status, rating range, and whether a rating already exists.
5. The rating is saved and becomes available in request details and reports.

### E. Viewing Reports

1. An administrator or maintenance staff member opens Reports.
2. The page displays request totals and status counts.
3. Administrators see campus-wide information.
4. Maintenance staff see information scoped to their applicable specialty or assignments.

---

## 13. Routes Reference

CampusCare uses server-rendered page routes and HTML form submissions.

| Method | Route | Access | Purpose |
|---|---|---|---|
| `GET` | `/` | Public | Redirects to Login or Dashboard depending on session |
| `GET` | `/login` | Public | Displays the login page |
| `POST` | `/login` | Public | Authenticates a user |
| `POST` | `/logout` | Signed-in users | Ends the current session |
| `GET` | `/register` | Public | Displays the registration page |
| `POST` | `/register` | Public | Creates a student, faculty, or staff account |
| `GET` | `/dashboard` | Signed-in users | Displays the role-appropriate dashboard |
| `GET` | `/profile` | Signed-in users | Displays the current user's profile |
| `POST` | `/profile` | Signed-in users | Updates profile information and optional profile photo |
| `POST` | `/profile/password` | Signed-in users | Changes the current user's password |
| `GET` | `/requests/new` | Student / Faculty | Displays the new request form |
| `POST` | `/requests` | Student / Faculty | Submits a maintenance request and optional photo |
| `GET` | `/requests/mine` | Signed-in users | Displays the current user's submitted requests |
| `GET` | `/requests/manage` | Staff / Administrator | Displays manageable requests; supports a status filter |
| `GET` | `/requests/:id` | Signed-in users with access | Displays request details after ownership or role-scope checks |
| `POST` | `/requests/:id/rate` | Signed-in users; request owner only | Submits a rating and optional feedback for a completed request |
| `POST` | `/requests/:id/update` | Staff / Administrator | Updates request status or assignment and handles completion photo |
| `GET` | `/reports` | Staff / Administrator | Displays scoped or campus-wide reports |
| `GET` | `/admin/users` | Administrator | Displays registered user accounts |

### Route Notes

- `:id` represents the numeric ID of a maintenance request.
- The `status` query parameter on `/requests/manage` can filter by `Pending`, `In Progress`, or `Completed`.
- A request detail page is available only to its requester, an administrator, or maintenance staff whose applicable specialty/assignment allows access.
- The route list describes application routes implemented in `app.js`; it is not a separate REST API.

---

## 14. Security and Data Handling

CampusCare includes several application-level security and validation measures.

### Authentication and Sessions

- User login is maintained through `express-session`.
- Session cookies use `httpOnly` and `sameSite: "lax"` settings.
- The cookie is configured as `secure` when `NODE_ENV` is set to `production`.
- The session has a configured four-hour maximum age.
- Logging out destroys the active session.

### Password Protection

- Passwords are hashed with `bcryptjs` before storage.
- Password verification uses bcrypt comparison.
- Password changes require the current password.
- New passwords must contain at least eight characters.

### Authorization and Request Access

- Login checks protect pages that require an authenticated user.
- Role checks restrict pages and actions to permitted roles.
- Requesters can view and rate only their own requests.
- Maintenance staff access is restricted by specialty or direct assignment.
- Administrators have broader request and user-management access.

### Input Validation and Database Queries

- CSPC email addresses are checked server-side.
- Registration validates the name, role, password length, and staff specialty.
- Request forms validate required fields, allowed categories, priorities, and length limits.
- Rating values must be from 1 to 5.
- Feedback is limited to 1,000 characters.
- Database operations use prepared statements with bound values for user-supplied data.

### Image Upload Validation

- Uploads are limited to one image per upload field.
- The maximum image size is 5 MB.
- Accepted image types are JPG/JPEG, PNG, WEBP, and GIF.
- The application checks the file MIME type and extension.
- Uploaded filenames are generated by the application rather than reusing the original filename.

### Output Rendering

EJS escaped output syntax (for example, `<%= value %>`) should be used when rendering user-provided values into HTML. Avoid rendering untrusted content as raw HTML.

### Deployment and Data Protection

- Keep `.env` and real credentials private.
- Use HTTPS in production.
- Use a strong session secret.
- Protect the database and uploaded files with appropriate access controls and backups.
- Review hosting storage behavior before deployment: SQLite data and uploaded images are stored on the application's filesystem unless persistent storage is configured.

---

## 15. Project Structure

The repository is organized around the Express application, database configuration, utilities, EJS views, public assets, tests, and project documentation.

```text
CampusCare/
├── config/
│   └── database.js
├── docs/
│   └── round2/
├── public/
│   ├── css/
│   ├── uploads/
│   │   ├── profiles/
│   │   └── requests/
│   └── ...
├── tests/
├── utils/
│   └── validation.js
├── views/
│   ├── partials/
│   └── ...
├── .env.example
├── .gitignore
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── LICENSE
└── README.md
```

### Important Directories and Files

| Path | Description |
|---|---|
| `config/database.js` | SQLite connection, table creation, supported column additions, and demo-account seeding |
| `utils/validation.js` | Shared validation helper |
| `views/` | EJS templates used to render application pages |
| `views/partials/` | Shared page components such as header and footer |
| `public/` | Static files served by Express |
| `public/uploads/profiles/` | Uploaded profile photos |
| `public/uploads/requests/` | Request photos and completion evidence |
| `tests/` | Automated test files |
| `docs/round2/` | Round 2 project activity documentation and evidence |
| `app.js` | Express configuration, middleware, authentication, authorization, and routes |
| `server.js` | Starts the application server |
| `.env.example` | Example environment configuration |
| `package.json` | Dependencies and npm scripts |
| `LICENSE` | MIT license |

The `...` entries above indicate additional files and assets that are not individually listed in this overview.

---

## 16. Running and Testing

### Available npm Scripts

| Command | Purpose |
|---|---|
| `npm install` | Installs project dependencies |
| `npm run dev` | Starts the application using Nodemon |
| `npm start` | Starts the application using Node.js |
| `npm test` | Runs the automated test suite with Vitest |

### Run the Automated Tests

From the project root:

```bash
npm test
```

The project includes Vitest and Supertest as development dependencies. The command runs the configured Vitest test suite.

### Suggested Manual Testing Checklist

Use the following checklist when checking the application in a local browser.

#### Authentication and Accounts

- [ ] Login page loads.
- [ ] Registration page loads.
- [ ] A valid CSPC email can be registered.
- [ ] An email outside the allowed CSPC domain is rejected.
- [ ] Duplicate email registration is rejected.
- [ ] Invalid login credentials are rejected.
- [ ] A signed-in user can log out.
- [ ] A signed-out user cannot open protected pages.

#### Requester Functions

- [ ] A student or faculty member can submit a maintenance request.
- [ ] Required request fields are validated.
- [ ] An optional request image can be uploaded.
- [ ] The requester can view their own requests.
- [ ] A requester cannot view another user's private request.
- [ ] A requester can rate an eligible completed request only once.

#### Maintenance Staff Functions

- [ ] Staff can open the dashboard and applicable request queue.
- [ ] Staff cannot update requests outside their allowed specialty or assignment.
- [ ] Staff can update an applicable request status.
- [ ] A request cannot be marked completed without completion photo evidence.

#### Administrator Functions

- [ ] An administrator can view requests across categories.
- [ ] An administrator can manage request assignments and statuses.
- [ ] An administrator can open Reports.
- [ ] An administrator can view the registered user list.

#### Validation and Security

- [ ] An upload larger than 5 MB is rejected.
- [ ] An unsupported image type is rejected.
- [ ] Invalid request IDs are handled safely.
- [ ] User-provided text is displayed as text rather than executable HTML.
- [ ] Direct access to restricted pages is denied.

The checklist is a guide for manual verification. Mark an item only after testing it in the current build.

---

## 17. Git and GitHub Collaboration

The project repository is hosted at [https://github.com/Yanii20/CampusCare](https://github.com/Yanii20/CampusCare).

### Recommended Workflow

1. Pull the latest changes before starting work.
2. Create a branch for a specific task when the team workflow requires it.
3. Make and test the changes locally.
4. Review changed files before staging.
5. Commit only the files related to the task.
6. Push the branch or commit according to the team's agreed workflow.
7. Review the changes on GitHub and resolve conflicts carefully.

### Common Git Commands

Check the current branch and working tree:

```bash
git status
```

Get the latest remote changes:

```bash
git pull origin main
```

Create and switch to a task branch:

```bash
git switch -c feature/short-task-name
```

Stage selected files:

```bash
git add README.md
```

Commit changes:

```bash
git commit -m "docs: improve project README"
```

Push the current branch:

```bash
git push
```

### Files That Need Special Care

- Do not commit `.env` or other files containing secrets.
- Do not stage the entire project blindly with `git add .`.
- Check whether files in `public/uploads/` are generated user uploads before staging them.
- Avoid committing local database files unless the team explicitly requires a database fixture.
- Review `git status` before and after every commit.

---

## 18. Troubleshooting

### `node` or `npm` Is Not Recognized

**Possible cause:** Node.js is not installed correctly or its installation directory is missing from the system PATH.

**What to do:**

1. Install a supported Node.js LTS release.
2. Close and reopen PowerShell or the terminal.
3. Run:

```bash
node -v
npm -v
```

If the commands still fail, check the Node.js installation and PATH configuration.

### `npm install` Fails While Installing `better-sqlite3`

**Possible cause:** The installed Node.js version or local build environment may not be compatible with the native SQLite package.

**What to do:**

1. Use a supported Node.js LTS version.
2. Confirm that the correct Node.js version is active.
3. Close other terminals that may be using an older installation.
4. Run `npm install` again from the project root.
5. Read the full error output before attempting to change package versions.

Avoid changing `package.json` or deleting the lockfile as a first troubleshooting step.

### `SESSION_SECRET is not configured`

**Possible cause:** The `.env` file is missing or does not contain `SESSION_SECRET`.

**What to do:**

1. Confirm that `.env` exists in the project root.
2. Add a private `SESSION_SECRET` value.
3. Restart the server.

### Port Is Already in Use

**Possible cause:** Another process is already using the configured port.

**What to do:**

- Stop the other process, or
- Set a different available `PORT` value in `.env`, then restart the server.

### Demo Account Cannot Log In

**Possible cause:** The database already contains an account with that email and the stored password may differ from the seed password.

**What to do:**

- Confirm that the email and password are typed correctly.
- Check whether the account was previously modified.
- Remember that the seed process does not overwrite an existing account with the same email.

### Uploaded Images Do Not Appear

**Possible cause:** The upload may have been rejected, the file may be missing, or the application may not have access to its upload directory.

**What to do:**

- Check that the image is JPG/JPEG, PNG, WEBP, or GIF.
- Check that it is no larger than 5 MB.
- Confirm that the `public/uploads/profiles/` and `public/uploads/requests/` directories are writable.
- Check the terminal for upload or filesystem errors.

### Database or Upload Data Disappears After Deployment

**Possible cause:** The hosting environment may use an ephemeral filesystem.

**What to do:**

- Check the hosting provider's persistent-volume configuration.
- Store the SQLite database and uploaded files on persistent storage if the hosting platform supports it.
- Back up the database and uploaded files before redeployment or migration.

---

## 19. Known Limitations

The current implementation has the following scope and operational considerations:

1. **Local SQLite storage:** The application uses a file-based SQLite database rather than a managed database service.
2. **Local image storage:** Uploaded images are stored in the application's `public/uploads/` directories rather than a dedicated cloud object-storage service.
3. **Demo accounts:** The database includes seeded demonstration accounts. These are not intended as production credentials.
4. **Email verification:** The application validates the CSPC email domain, but domain validation alone does not prove that the user owns or can access the email inbox.
5. **Password recovery:** The documented application routes include password changing for signed-in users; a separate self-service password-reset route is not included in the current route list.
6. **Hosting persistence:** A deployment must be configured with persistent storage if database records and uploaded files are expected to survive replacement of the application instance.
7. **Specialist availability:** Automatic assignment selects among matching staff accounts using active assigned-request counts. It does not establish real-time staff availability.

These limitations describe the current documented implementation and should be reconsidered if the system is extended.

---

## 20. AI Assistance Disclosure

AI tools may be used as support during project documentation and development activities, such as organizing explanations, reviewing wording, and helping identify possible issues.

AI-generated suggestions should be reviewed and verified by the project team before being included in the project. The team remains responsible for understanding, testing, and validating the application's code, features, and documentation.

This README was organized and edited with AI assistance. The technical descriptions were checked against the available project source files and configuration. This disclosure does not claim that AI generated the application's entire source code.

---

## 21. Team Members

The project was developed collaboratively by the following team members:

| Team Member |
|---|
| Jillian Mae G. Relleve |
| Euniece I. Tanay |
| Russel Jade Tabornal |

Individual contribution descriptions are not listed here because they should reflect the team's confirmed division of work rather than assumed assignments.

---

## 22. License

CampusCare is distributed under the **MIT License**.

See the [`LICENSE`](LICENSE) file in the repository for the complete license text.

---

**CampusCare — Campus Maintenance Request System**  
*Camarines Sur Polytechnic Colleges (CSPC)*
