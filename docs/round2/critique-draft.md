# Round 2 Critique Draft – UniFix

## Overview

**System Evaluated:** UniFix – Campus Maintenance Request System  
**Activity:** Final Laboratory 4 – Round 2 Development, UAT, and Critique  
**Testing Phase:** Round 2  
**Testing Status:** Completed

### Purpose

This document presents the results of the Round 2 evaluation of the UniFix system. The evaluation focuses on security, access control, input validation, and the verification of previously identified findings. The purpose is to determine whether the system properly handles user requests, protects information, and prevents unauthorized activities.

## 1. Security and Access Control Testing

| Test ID | Test Description | Testing Procedure | Actual Result | Status |
|---|---|---|---|---|
| R2-01 | URL/ID Manipulation | Changed the request ID in the URL while logged in as an ordinary user to check whether another user's request could be accessed. | The system prevented access to requests that did not belong to the logged-in account. | Passed |
| R2-02 | CSRF Protection | Removed the hidden `_csrf` input from the request form using browser developer tools, then attempted to submit the form. | The system rejected the submission and displayed "Request could not be verified." | Passed |
| R2-03 | Input Validation | Removed the `maxlength="2000"` attribute and submitted a description containing 2,003 characters. | The system rejected the input and displayed a validation message requiring the description to contain 20–2,000 characters. | Passed |
| R2-04 | Cross-Site Scripting (XSS) | Submitted `<script>alert('XSS Test')</script>` in the request description and refreshed the request page. | The submitted script appeared as plain text, and no JavaScript alert was executed. | Passed |
| R2-05 | SQL Injection Login | Performed SQL injection testing on the login functionality, including previous testing activities. | The login system did not allow unauthorized access through the attempted SQL injection testing. The email validation also rejected the apostrophe-containing input used during the latest attempt. | Passed |
| R2-06 | Privileged URL Access | Attempted to access requests and pages that were not authorized for the logged-in ordinary user. | The system prevented access to requests and pages that did not belong to or were not authorized for the account. | Passed |

## 2. Test Observations

### 2.1 URL/ID Manipulation and Access Control

The URL/ID manipulation test showed that an ordinary user could not access another user's request by changing the request ID in the URL. Additional access control testing also showed that the system restricted users from accessing requests and pages outside their authorization.

### 2.2 CSRF Protection

When the hidden CSRF token was removed from the request form, the system rejected the submission and displayed the message "Request could not be verified." This indicates that the system checks for the required CSRF token before accepting form submissions.

### 2.3 Input Validation

The system enforced the maximum description length on the server side. Even after removing the browser's `maxlength` attribute, the system rejected the 2,003-character description and displayed the appropriate validation message.

### 2.4 Cross-Site Scripting (XSS)

The submitted script appeared as plain text on the request page. After refreshing the page, no JavaScript alert appeared. No execution of the tested script was observed.

### 2.5 SQL Injection

SQL injection testing was performed on the login functionality during previous testing activities. The system did not allow unauthorized login through the attempted tests. During the latest attempt, the email field also rejected the apostrophe-containing input because it did not follow the required email format.

## 3. Verification of Previous Inspection Findings

The following findings from the previous inspection were also checked during the evaluation.

| Finding ID | Previous Finding | Verification Result | Status |
|---|---|---|---|
| UNI-01 | Technician Category Data Consistency | The technician category information was checked to determine whether changes were properly saved and displayed. No inconsistency was observed during verification. | Passed |
| UNI-02 | Admin Request Status Permissions | The administrator's request status permissions were checked against the system's documented requirements. No issue was observed during verification. | Passed |

## 4. New Findings

No new confirmed security defects were identified during the completed Round 2 checks.

The tested security controls and previously identified inspection findings did not reveal additional issues during verification.

## 5. Summary of Testing Results

### Security and Access Control Checks

| Result | Number of Tests |
|---|---:|
| Total Security Checks | 6 |
| Passed | 6 |
| Failed | 0 |
| Inconclusive | 0 |
| Pending | 0 |

### Previous Inspection Findings

| Result | Number of Findings |
|---|---:|
| Total Previous Findings | 2 |
| Passed | 2 |
| Failed | 0 |
| Pending | 0 |

**New Confirmed Findings:** None identified.

## 6. Conclusion

Based on the completed testing and verification, the UniFix system demonstrated appropriate behavior in the tested areas of security and access control. The system prevented unauthorized access to other users' requests, rejected form submissions without a valid CSRF token, enforced input length restrictions, and did not execute the tested XSS payload.

The SQL injection checks performed during previous testing activities also indicated that unauthorized login attempts were prevented. Additionally, the two previously identified inspection findings were verified without observing the reported issues.

Overall, the completed checks did not reveal any new confirmed defects in the areas evaluated. Continued security testing and regular maintenance are still recommended to help ensure that the system remains reliable and secure.