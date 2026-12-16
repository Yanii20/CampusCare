# AI-Assisted Development Log – CampusCare

## Purpose

This log documents the requirements for which AI assistance was used to develop test cases. Each AI-assisted test case was reviewed and executed against the CampusCare application to verify whether the expected behavior was met.

## AI-Assisted Entries

### Entry 1 – FR-3: Tracking Number and Confirmation

**Requirement:** The system should generate a unique tracking number and display a confirmation after a maintenance request is successfully submitted.

**AI Assistance:** AI was used to help develop a test case that verifies whether a submitted request receives a tracking number and whether the confirmation message is displayed.

**Verification:** The test was executed by submitting a valid maintenance request. The application displayed a confirmation message with the generated request number. The result was checked against the submitted request in the system.

### Entry 2 – FR-6: Maintenance Staff Status Updates

**Requirement:** Maintenance staff should be able to update the status of assigned maintenance requests.

**AI Assistance:** AI was used to help develop a test case that checks whether maintenance staff can update a request's status and whether the updated status is reflected in the requester's view.

**Verification:** The test was executed by updating an assigned request from In Progress to Completed. The requester account was then used to verify that the changes were reflected.

### Entry 3 – NFR-6: Role-Based Access Restrictions

**Requirement:** Users should only be able to access requests and pages permitted for their assigned roles.

**AI Assistance:** AI was used to help identify test scenarios for checking unauthorized access, including direct URL access and attempts to submit unauthorized role or assignment values.

**Verification:** The test cases were executed using different user roles. Unauthorized access attempts were rejected, and restricted pages returned the expected access-denied responses.

### Entry 4 – NFR-4: Requester Contact Information Privacy

**Requirement:** Requester contact information should only be accessible to authorized users.

**AI Assistance:** AI was used to help develop test scenarios that check whether requesters can access their own contact information and whether other requesters are prevented from viewing it.

**Verification:** The test was executed using the request owner's account, another requester's account, a maintenance staff account, and an administrator account. Access restrictions were checked based on the expected permissions.

## Summary

The AI-assisted test cases were reviewed and manually executed against the CampusCare application. Their actual results and supporting evidence were recorded in the test cases document.