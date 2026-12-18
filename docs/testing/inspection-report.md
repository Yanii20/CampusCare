# SOURCE CODE INSPECTION REPORT

## Repository Information

**Repository inspected:** https://github.com/Nic-Dell/campus-maintenance-system.git

**Commit:** `93457cf2c9ce2b88be1914315cf658ea0d0cf0f0`

**Module(s):** Authentication, Maintenance, Profile, Administration, Models, Middleware, Views, and Tests

**Date:** December 18, 2026

**Duration:** 2 hours

**Author (counterpart group):** UniFix

**Reader:** Euniece Tanay  
**Inspector:** Russel Jade Tabornal  
**Recorder:** Jillian Mae Relleve  
**Moderator:** Euniece Tanay

---

## Inspection Findings

| Finding | Location (file:line) | Checklist Item | Severity | Description | Evidence |
|---|---|---|---|---|---|
| UNI-01 | `models/accounts.js:11–17`; `controllers/authController.js:115–118`; `controllers/profileController.js:106–110` | J – Requirements traceable to code and tests | Major (provisional) | The technician category update process performs a DELETE followed by separate INSERT operations without a transaction. Staff registration and profile updates also save account information separately from technician categories. If an insertion fails after the deletion or account update, the categories may become partially saved or unavailable. This represents a potential data-consistency issue. | The `setTechnicianCategories()` function deletes existing categories and inserts replacements individually. No transaction handling was identified in the inspected files. |
| UNI-02 | `README.md:35`; `REQUIREMENTS.md:35, 93–96`; `routes/maintenance.js` (POST `/requests/:id/status`); `docs/testing/test-cases.md` (TC-09) | J – Requirements traceable to code and tests | Minor | The README states that administrators can change request statuses. However, the requirements specify that administrators have read-only access and only assigned technicians can update request statuses. The route middleware and TC-09 test also enforce this restriction. This creates an inconsistency between the README and the actual system requirements and behavior. | The README description conflicts with FR-08, UC-05, the route's `hasRole(['staff'])` restriction, and TC-09's administrator status-update denial test. |

---

## Additional Checklist Observations

| Checklist Item | Observation |
|---|---|
| A – Parameterized SQL queries | No unparameterized SQL issue was identified in the inspected queries. |
| B – Output escaping | Dynamic output uses escaped EJS expressions (`<%=`). Unescaped includes are used for trusted partial templates. |
| C – Server-side validation | Server-side validation is present for the inspected registration, profile, maintenance request, and status-update inputs. |
| D – Role and ownership checks | Role restrictions and request ownership checks were identified in the inspected routes and controllers. |
| E – Error handling | Error handling and user-facing error messages were observed. |
| F – Secrets and credentials | No exposed credentials were identified in the inspected source. The `.env` file is ignored and is not tracked in the inspected repository history. |
| G – Naming and dead code | No confirmed dead-code issue or misleading function naming was identified. |
| H – Function responsibility | `postStatus()` contains several related operations, including validation, authorization, image handling, status updates, and cleanup. This was noted as a maintainability observation, not a confirmed defect. |
| I – AI-generated sections and tests | An AI-assisted development log identifies assisted features and links them to requirements and test cases. |
| J – Requirements traceability | UNI-01 and UNI-02 were identified as concerns involving data consistency and documentation-to-requirement consistency. |

---

## Summary of Findings

- **Critical:** 0
- **Major:** 1
- **Minor:** 1
- **Trivial:** 0

**Total formal findings:** 2

## Recommendation

**Re-inspect**

The inspection identified a potential data-consistency issue and an inconsistency between the project documentation and its stated requirements. The findings should be reviewed before the inspection is considered complete.

---

## Inspection Notes

The inspection was conducted through source-code review, examination of the project's requirements and test documentation, and execution of the available automated tests.

The following test results were observed:

- `npm test` – 27 tests passed, 0 failed.
- `npm run test:integration` – 1 test passed, 0 failed.
- **Total:** 28 tests passed across the two commands.

The automated test results indicate that the existing test suites passed during inspection. However, passing tests do not necessarily rule out the potential issues documented in this report.

The inspection activities were assigned among the Reader, Inspector, Recorder, and Moderator identified above. The inspection was conducted independently using the counterpart group's available source code and documentation. No participation from the counterpart group's members is claimed in this report.