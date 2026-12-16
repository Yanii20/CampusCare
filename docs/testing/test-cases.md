# Test Cases – CampusCare

## 1. Test Accounts

STAFF and ADMIN are the default accounts created by the application when using a fresh database. S1 and S2 are registered manually through the sign-up page. The test cases refer to these accounts using their aliases.

| Alias | Role | Name | Email | Password |
|---|---|---|---|---|
| S1 | Student (Requester) | Ana Reyes | s1@my.cspc.edu.ph | TestPass123! |
| S2 | Student (Requester) | Marco Villanueva | s2@my.cspc.edu.ph | TestPass123! |
| STAFF | Maintenance Staff | Maintenance Staff | staff@gmail.com | Staff123! |
| ADMIN | Admin | Campus Administrator | admin@gmail.com | Admin123! |

## 2. Requirements Added for Testing

- **NFR-6 (Must):** A user can open only their own requests, and each page refuses roles that are not authorized to access it.
- **NFR-7 (Must):** Only a registered user with the correct password can sign in, and signing out ends the authenticated session.

## 3. Requirements Traceability

| Req. | Requirement (Short) | Priority | Test Cases |
|---|---|---|---|
| FR-1 | Submit a request with location, category, and description | Must | TC-01, TC-02, TC-03, TC-04, TC-21, TC-22, TC-23, TC-24 |
| FR-2 | Attach one or more photos to a request | Could | TC-05 (basic attachment check; multiple-photo and invalid-file testing still needed) |
| FR-3 | Tracking number and confirmation on submit | Should | TC-01, TC-05 |
| FR-4 | Admin sets priority and assigns requests to staff | Must | TC-06, TC-07, TC-09 |
| FR-5 | Requester is notified when request status changes | Must | TC-08 (status visibility tested; notification delivery still needs verification) |
| FR-6 | Staff updates status and adds completion notes | Must | TC-08, TC-09 (status updates tested; completion notes still need verification) |
| FR-7 | Reports: volume, resolution time, and recurring issues | Could | TC-10 (volume and status counts tested; other report details still need verification) |
| NFR-1 | Pages load within the required performance time | Must | Not yet tested |
| NFR-2 | System maintains 99% availability during operating hours | Must | TC-13 (basic restart check only; 99% availability not measured) |
| NFR-3 | Keyboard-only use and visible labels | Must | TC-11, TC-12 |
| NFR-4 | Contact information is visible only to authorized personnel | Must | TC-25 |
| NFR-5 | Records are preserved without data loss | Must | TC-13 |
| NFR-6 | Users open only their own requests; pages refuse unauthorized roles | Must | TC-07, TC-14, TC-16, TC-17, TC-25 |
| NFR-7 | Sign-in requires the correct password; sign-out ends the session | Must | TC-15, TC-18, TC-19, TC-20 |
| IR-1 | Optional safety-related maintenance flag | Should | Not yet tested |
| IR-2 | Keyboard and common screen-reader accessibility | Must | TC-11, TC-12 (screen-reader testing still needed) |

## 4. Test Case Results

| ID | Title | Category | Precondition | Steps | Expected Result | Actual Result | Req. | AI | Result | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-01 | Submit a valid request | Functional | Requester is logged in. | 1. Open New Request. 2. Enter valid request details. 3. Submit. | The application displays a confirmation with a request number and shows the new request with Pending status. | Submitted "Broken Light" under Electrical, Acad 1, Room 003, with High priority. The application displayed "Request #2 was submitted." and the new request appeared with Pending status. | FR-1, FR-3 | — | Pass | `TC-01-submit-valid.png` |
| TC-02 | Whitespace-only title | Negative | Requester is logged in. | 1. Open New Request. 2. Enter three spaces in the title field. 3. Complete the other required fields. 4. Submit. | The application rejects the title, displays an error, and does not create a request. | The server returned HTTP 400, and the request was rejected. | FR-1 | — | Pass | `TC-02-blank-title.png` |
| TC-03 | Title at 100 and 101 characters | Boundary | Requester is logged in. | 1. Submit a 100-character title. 2. Repeat with a 101-character title. | A 100-character title is accepted, while a 101-character title is rejected. | The 100-character title was accepted. The 101-character title was tested after removing the maxlength restriction and was rejected. | FR-1 | — | Pass | `TC-03-title-100.png`; `TC-03-title-101.png` |
| TC-04 | Description at 1500 and 1501 characters | Boundary | Requester is logged in. | 1. Enter a 1500-character description. 2. Repeat with 1501 characters. 3. Submit both entries. | A 1500-character description is accepted, while a 1501-character description is rejected. | The 1501-character submission was rejected by the server with HTTP 400. Evidence was also captured for the 1500-character boundary test. | FR-1 | — | Pass | `TC-04-description-1500.png`; `TC-04-description-1501.png`; `TC-04-description-cant_add_more_than_1500.png` |
| TC-05 | Open a request by its reference number | Functional | A request has been submitted successfully. | 1. Note the request number in the confirmation. 2. Open My Requests. 3. Open the corresponding Details page. | The request number in the confirmation matches the number in My Requests and the Details page. The submitted information and attachment are displayed. | The confirmation showed Request #2, which matched the request row and Details page at `/requests/2`. The submitted information and attached photo were displayed. | FR-2, FR-3 | 1 | Pass | `TC-05-open-by-number.png` |
| TC-06 | Admin assigns a request | Functional | Admin is logged in and a request is available. | 1. Open request management. 2. Select a request. 3. Assign it to Maintenance Staff. 4. Save. | The application confirms the update and displays Maintenance Staff as the assigned person. | The application displayed "Request #7 was updated." and showed Maintenance Staff as the assignee of request #7. | FR-4 | — | Pass | `TC-06-admin-assign.png` |
| TC-07 | Forged assignee ID is refused | Security | Admin is logged in and a request is available for assignment. | 1. Modify the assignment request using an invalid or unauthorized staff ID. 2. Submit the modified request. 3. Check the existing assignment. | The application rejects the invalid staff ID and keeps the existing assignee unchanged. | The application displayed "Please choose a valid maintenance staff member." Request #7 remained assigned to Maintenance Staff. | FR-4, NFR-6 | 3 | Pass | `TC-07-forged-assignee.png`; `TC-07-edited-option.png` |
| TC-08 | Requester sees status changes | Functional | A request is assigned to Maintenance Staff. | 1. Log in as STAFF. 2. Change the request to In Progress. 3. Log in as the requester and check the status. 4. Update it to Completed and check again. | The requester can see the updated status after Maintenance Staff changes the request. | Staff changed request #7 to In Progress, and the requester saw the updated status. Staff then completed the request, and the requester saw Completed. | FR-5, FR-6 | 2 | Pass | `TC-08-ana-in-progress.png`; `TC-08-ana-completed.png` (save the Completed screenshot if not yet saved) |
| TC-09 | Status change keeps the assignee | Functional | A request has already been assigned to Maintenance Staff. | 1. Open the request before changing its status. 2. Update its status. 3. Reopen the request and check the assignee. | Changing the request status does not remove or change its assigned maintenance staff member. | Request #7 remained assigned to Maintenance Staff after its status changed to In Progress and Completed. | FR-4, FR-6 | — | Pass | `TC-09-before.png`; `TC-09-after.png` |
| TC-10 | Reports match the list | Functional | Admin is logged in and maintenance requests are available. | 1. Open Reports. 2. Check the total number of requests. 3. Compare the status counts with the request management list. | The total number of requests matches the sum of requests in the different status categories. | The Reports page displayed Total 7: Pending 5, In Progress 0, and Completed 2. The counts matched the requester's dashboard total. | FR-7 | — | Pass | `TC-10-reports-counts.png`; `TC-10-manage-list.png` |
| TC-11 | Submit a request using the keyboard only | Accessibility | Requester is logged in and New Request is open. | 1. Use Tab to navigate the form. 2. Observe the focus indicator. 3. Complete the form using the keyboard. 4. Submit without a mouse. | Controls can be accessed using the keyboard, focus is visible, and the request can be submitted without a mouse. | The focus indicator was visible, and a request titled "Broken Door Knob" was successfully submitted using the keyboard. | NFR-3, IR-2 | — | Pass | `TC-11-keyboard-focus.png`; `TC-11-keyboard-submitted.png` |
| TC-12 | Visible labels on every field | Accessibility | Login, Register, and New Request pages are accessible. | 1. Open Login. 2. Inspect its form labels. 3. Repeat for Register and New Request. 4. Check label associations where applicable. | Every inspected field has a visible and properly associated label. | The required fields on all three pages displayed visible labels. Register labels also used `for` attributes. | NFR-3, IR-2 | — | Pass | `TC-12-labels-login.png`; `TC-12-labels-register.png`; `TC-12-labels-new-request.png` |
| TC-13 | Records survive a restart | Functional | At least one request has been saved. | 1. Record an existing request. 2. Stop the application. 3. Restart it. 4. Open the request list and check the recorded request. | Previously submitted requests remain available with the same request numbers and statuses after restarting the server. | The server was stopped and restarted. After logging in again, the previously submitted requests were still available. | NFR-2, NFR-5 | — | Pass | `TC-13-after-restart.png`; `TC-13-restart-terminal.png` |
| TC-14 | Cross-account request access | Security | S1 and S2 accounts exist, and S1 has submitted a request. | 1. Log in as S2. 2. Open S1's request using its request ID. | A requester cannot open another user's request. The application returns HTTP 403 and displays an access-denied message. | S2 attempted to open a request belonging to S1. The application refused access and displayed "Access denied - You can only view your own requests." | NFR-4, NFR-6 | 4 | Pass | `TC-14-cross-account.png` |
| TC-15 | Logged-out access is redirected | Security | User is logged out. | 1. Open protected application URLs directly without logging in. 2. Observe the response and redirection. | Unauthenticated users are redirected to Login and cannot view private application data. | All six tested URLs returned HTTP 302 and redirected to `/login`. The page displayed "Please log in to continue." | NFR-7 | — | Pass | `TC-15-redirects.png`; `TC-15-login-message.png` |
| TC-16 | Wrong-role pages are refused | Security | Requester and Maintenance Staff accounts are available. | 1. Log in as a requester and open restricted management and administrative pages. 2. Log in as STAFF and open restricted pages. | Users with unauthorized roles receive HTTP 403 when attempting to access restricted pages. | Student access to `/requests/manage`, `/reports`, and `/admin/users` was refused. Maintenance Staff access to `/admin/users` and `/requests/new` was also refused. The tested pages returned HTTP 403. | NFR-6 | 3 | Pass | `TC-16-ana-manage.png`; `TC-16-ana-reports.png`; `TC-16-staff-admin-users.png`; `TC-16-staff-new-request.png`; `TC-16-ana-admin-users.png` |
| TC-17 | Registration allows requester and staff roles but refuses admin registration | Security | Register page is accessible without logging in. | 1. Open Register. 2. Check available roles. 3. Register using an allowed role. 4. Attempt to register using a forged Admin role value. | Registration allows Requester and Maintenance Staff roles. Attempts to register an Admin account through a forged role value are rejected. | The Account Type dropdown displayed Requester and Maintenance Staff. A Maintenance Staff account was successfully created, while the forged Admin registration attempt was rejected. | NFR-6 | 3 | Pass | `TC-17-role-choices.png`; `TC-17-staff-result.png`; `TC-17-admin-forged.png` |
| TC-18 | Wrong password | Negative | A registered user account exists. | 1. Open Login. 2. Enter the registered email address. 3. Enter an incorrect password. 4. Submit. | The application returns HTTP 401, displays "Invalid email or password.", and does not allow the user to sign in. | The application returned HTTP 401 and rejected the login attempt. | NFR-7 | — | Pass | `TC-18-wrong-password.png` |
| TC-19 | Empty credentials | Negative | User is logged out and Login is open. | 1. Leave the email and password fields empty. 2. Submit the login form. | The application rejects the login attempt and does not authenticate the user. | The login form was tested with empty credentials. The application rejected the submission. | NFR-7 | — | Pass | `TC-19-empty-credentials.png` |
| TC-20 | Logout ends the session | Security | User is logged in. | 1. Click Logout. 2. Observe the page after logout. 3. Attempt to access a protected page again. | After logging out, the user is redirected to Login and cannot access private pages using the previous session. | After logout, the application displayed `/login` and "Please log in to continue." No private data was displayed. | NFR-7 | — | Pass | `TC-20-after-logout.png` |
| TC-21 | Special characters in the title | Boundary | Requester is logged in. | 1. Open New Request. 2. Enter `Niño's O'Brien lamp` as the title. 3. Complete the required fields. 4. Submit and inspect the Details page. | A title containing special characters is accepted and displayed correctly. | The request was submitted, and its details were opened for inspection. | FR-1 | — | Pass | `TC-21-special-characters.png` |
| TC-22 | Leading and trailing spaces are trimmed | Boundary | Requester is logged in. | 1. Open New Request. 2. Enter a title with spaces before and after "Loose door". 3. Complete the required fields. 4. Submit and inspect the Details page. | The application accepts the title and removes unnecessary spaces at the beginning and end. | The request was accepted, and the title's handling of spaces was inspected on the Details page. | FR-1 | — | Pass | `TC-22-trimmed-spaces.png` |
| TC-23 | One-character values | Boundary | Requester is logged in. | 1. Open New Request. 2. Enter "A" as the title, "B" as the location, and "C" as the description. 3. Submit. | The application accepts one-character values for the tested fields if they meet the field validation rules. | The request was submitted using "A" as the title, "B" as the location, and "C" as the description. | FR-1 | — | Pass | `TC-23-one-character.png` |
| TC-24 | Script tag in the title is not executed | Security | Requester is logged in. | 1. Open New Request. 2. Enter `<script>alert(1)</script>` as the title. 3. Submit. 4. Inspect the request list and Details page. | The application does not execute the submitted script. No alert box appears, and the input is safely handled. | No alert box appeared during the test. | FR-1 | — | Pass | `TC-24-script-tag.png` |
| TC-25 | Requester contact information privacy | Security | S1 has submitted a request. S2, STAFF, and ADMIN accounts are available. | 1. Log in as S1 and open the request details. 2. Log in as S2 and attempt to open the same request. 3. Log in as STAFF and open it. 4. Log in as ADMIN and open it. | The request owner can view their own information. Another requester is denied access. Authorized Maintenance Staff and Admin accounts can view the information needed for their responsibilities. | S1 could view the requester's email address. S2 received an access-denied message. STAFF and ADMIN could view the request information. | NFR-4, NFR-6 | 4 | Pass | `TC-25-owner.png`; `TC-25-other-requester-denied.png`; `TC-25-staff.png`; `TC-25-admin.png` |

## 5. Test Summary

| Result | Number of Test Cases |
|---|---:|
| Pass | 25 |
| Fail | 0 |
| Incomplete | 0 |
| **Total** | **25** |

All 25 test cases were executed and recorded as passed based on the observed results.

### Coverage Notes

- FR-2 was checked through the attachment displayed in TC-05. Multiple-photo and invalid-file scenarios still need testing.
- FR-5 testing confirms that the requester can see status changes. Actual notification delivery has not been independently verified.
- FR-6 testing confirms status updates. Completion notes and repair-photo submission still need verification.
- FR-7 testing checks request volume and status counts. Average resolution time and recurring issues by building have not been independently verified.
- NFR-1 performance testing and NFR-2 availability measurement have not been completed.
- IR-1 safety-related request flagging has not been directly tested.
- IR-2 has partial keyboard and label coverage. Screen-reader testing has not been completed.