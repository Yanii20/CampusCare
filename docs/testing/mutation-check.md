# Mutation Check Report

## 1. Purpose

The mutation check was conducted to determine whether the automated test suite could detect intentional errors in important application functions and access controls.

Three mutations were introduced temporarily. After each test, the original code was restored to ensure that the application remained functional.

## 2. Mutation Results

### M1 – Email Validation

**File:** `utils/validation.js`

**Intentional change:**

The `validEmail()` function was temporarily modified to always return `false`.

**Test result:**
- 6 tests failed.
- 12 tests passed.
- Four failures were directly related to email validation.
- Two route tests also failed because the test accounts could not log in after email validation was disabled.

**Conclusion:** The automated tests successfully detected the incorrect email validation behavior and its effect on login-dependent routes.

**Evidence:** `mutation-evidence/M1-email-validation.png`

### M2 – Request Ownership Verification

**File:** `app.js`

**Intentional change:**

The ownership verification:

`const isOwner = Number(request.user_id) === userId;`

was temporarily changed to:

`const isOwner = true;`

**Test result:**
- 1 test failed.
- 17 tests passed.
- The test `should prevent a student from viewing another student's request` expected status 403 but received 200.

**Conclusion:** The route test successfully detected that a student could access another student's maintenance request when the ownership check was bypassed.

**Evidence:** `mutation-evidence/M2-ownership-check.png`

### M3 – Admin Role Restriction

**File:** `app.js`

**Intentional change:**

The admin role restriction on `/admin/users`:

`requireRole("admin"),`

was temporarily replaced with:

`(req, res, next) => next(),`

**Test result:**
- 1 test failed.
- 17 tests passed.
- The test `should prevent students from accessing admin user management` expected status 403 but received 200.

**Conclusion:** The route test successfully detected that a student could access the admin user management page when the role restriction was removed.

**Evidence:** `mutation-evidence/M3-admin-role-check.png`

## 3. Restoration and Final Verification

After each mutation check, the original application code was restored.

The final test execution completed successfully:

- Test files passed: 2
- Total tests passed: 18
- Failed tests: 0

This confirms that the original application behavior was restored and that the automated test suite continued to pass.

## 4. Overall Conclusion

All three intentional mutations were detected by the automated test suite. The results demonstrate that the tests can identify errors in email validation, request ownership verification, and role-based access control.

All original code changes were restored, and the final test execution confirmed that all 18 tests passed successfully.