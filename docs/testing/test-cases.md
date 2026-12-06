# Test cases - CampusCare

## Test accounts

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| Student (requester) | Ana Reyes | s1@my.cspc.edu.ph | TestPass123! |
| Student (requester) | Marco Villanueva | s2@my.cspc.edu.ph | TestPass123! |
| Staff | Maintenance Staff | staff@gmail.com | Staff123! |
| Admin | Campus Administrator | admin@gmail.com | Admin123! |

## Requirements added for testing

- NFR-6 (Must): A user can open only their own requests, and each page refuses roles that should not use it.
- NFR-7 (Must): Only a registered user with the correct password can sign in, and signing out ends the session.

Add both to the requirements document so it matches this table.

## Traceability

| Req. | Requirement (short) | Priority | In app? | Test cases |
| --- | --- | --- | --- | --- |
| FR-1 | Submit a request with location, category, description | Must | Yes | TC-01, TC-02, TC-03, TC-04 |
| FR-2 | Attach photos to a request | Could | Not implemented | none (Known issue) |
| FR-3 | Tracking number and confirmation on submit | Should | Partly: confirmation shows the request number; no tracking number format or notice | TC-05 |
| FR-4 | Admin sets priority and assigns to staff | Must | Partly: admin and staff can assign; the requester chooses the priority and the admin cannot change it | TC-06, TC-07, TC-09 |
| FR-5 | Requester notified when status changes | Must | Partly: requester sees the status on My requests; nothing is sent to them | TC-08 |
| FR-6 | Staff updates status and adds completion notes | Must | Partly: status updates work; there are no completion notes | TC-08, TC-09 |
| FR-7 | Reports: volume, resolution time, recurring issues | Could | Partly: counts by status and a list of all requests; no resolution time or recurring issues | TC-10 |
| NFR-3 | Keyboard-only use, visible labels | Must | To be tested | TC-11, TC-12 |
| NFR-4 | Contact info visible only to authorized staff | Must | To be tested | TC-14, TC-17 |
| NFR-5 | Records are preserved without data loss | Must | Yes | TC-13 |
| NFR-6 | Users open only their own requests; pages refuse other roles | Must | Yes | TC-14, TC-15, TC-16, TC-17 |
| NFR-7 | Sign-in needs the correct password; sign-out ends the session | Must | Yes | TC-18, TC-19, TC-20 |
| IR-1 | Optional safety-related flag | Should | Not implemented: no safety field is saved | none (Known issue) |

## Test cases

Fill in "Actual result" and "Pass/Fail" while running each case (Lab 1, Step 4).

### TC-01 Submit a valid request
- Requirement: FR-1 | Category: Normal | Priority: Must
- Precondition: Logged in as Ana (s1@my.cspc.edu.ph).
- Test data: Title "Broken ceiling fan"; Category Electrical; Location "Acad 4, Room 201"; Priority Normal; Description "The ceiling fan does not turn on."
- Steps:
  1. Click New request.
  2. Fill in the form with the test data.
  3. Click the submit button.
- Expected result: You are taken to My requests. A green message says "Request #N was submitted." (N is the new request number). A new row shows "Broken ceiling fan" with status Pending.
- Actual result:
- Pass/Fail:

### TC-02 Required field left blank
- Requirement: FR-1 | Category: Negative | Priority: Must
- Precondition: Logged in as Ana.
- Test data: Title is three spaces; all other fields valid (same as TC-01).
- Steps:
  1. Open New request.
  2. Type three spaces in Title and fill the other fields.
  3. Submit.
- Expected result: The page stays on the form (HTTP 400). The message "Please complete all required fields." appears. The other values you typed are still in the form. No new request appears in My requests.
- Note: Three spaces get past the browser's own required check, so the server's check is what is tested.
- Actual result:
- Pass/Fail:

### TC-03 Title length limit (100 characters)
- Requirement: FR-1 | Category: Boundary | Priority: Must
- Precondition: Logged in as Ana.
- Test data: A = a title of exactly 100 characters; B = a title of exactly 101 characters. Other fields valid. Generate the titles by typing `'A'.repeat(100)` and `'A'.repeat(101)` in the browser console and copying the output.
- Steps:
  1. Submit the form with title A.
  2. Submit the form again with title B.
- Expected result: A is accepted with "Request #N was submitted." B is refused (HTTP 400) with "Please check the field values and length limits." and no request is created.
- Actual result:
- Pass/Fail:

### TC-04 Description length limit (1500 characters)
- Requirement: FR-1 | Category: Boundary | Priority: Must
- Precondition: Logged in as Ana.
- Test data: A = a description of exactly 1500 characters; B = exactly 1501 characters. Other fields valid.
- Steps:
  1. Submit the form with description A.
  2. Submit the form again with description B.
- Expected result: A is accepted. B is refused (HTTP 400) with "Please check the field values and length limits." and no request is created.
- Actual result:
- Pass/Fail:

### TC-05 Open a request by its reference number
- Requirement: FR-3 | Category: Normal | Priority: Should
- Precondition: Logged in as Ana.
- Test data: Same as TC-01.
- Steps:
  1. Submit a new request and read the message "Request #N was submitted."
  2. In My requests, find the row numbered #N and click Details.
- Expected result: The number in the message matches the number in the list. The details page is titled "Request #N" and shows the data you entered.
- Note: There is no separate tracking number format or confirmation notice (Known issue).
- Actual result:
- Pass/Fail:

### TC-06 Admin assigns a request
- Requirement: FR-4 | Category: Normal | Priority: Must
- Precondition: A Pending, unassigned request exists (from TC-01). Logged in as admin@gmail.com.
- Test data: Assign to "Maintenance Staff"; keep the status Pending.
- Steps:
  1. Open Manage requests.
  2. Find the request.
  3. Choose Maintenance Staff in the assign dropdown.
  4. Save the update.
- Expected result: A green message says "Request #N was updated." The row shows Maintenance Staff as the assignee.
- Actual result:
- Pass/Fail:

### TC-07 Forged assignee is refused
- Requirement: FR-4 | Category: Negative | Priority: Must
- Precondition: Logged in as admin. Account id 1 is the seeded admin, who is not a staff member.
- Test data: Assignee value changed to 1.
- Steps:
  1. Open Manage requests.
  2. Right-click the assign dropdown and choose Inspect.
  3. Change one option's value to 1, then select that option.
  4. Save the update.
- Expected result: You are returned to Manage requests with the message "Please choose a valid maintenance staff member." The request's assignee does not change.
- Actual result:
- Pass/Fail:

### TC-08 Requester sees status changes
- Requirement: FR-5, FR-6 | Category: Normal | Priority: Must
- Precondition: A request owned by Ana is assigned (TC-06). Logged in as staff@gmail.com.
- Test data: Status In Progress, then Completed.
- Steps:
  1. As staff, open Manage requests and set the request to In Progress.
  2. Log out and log in as Ana. Open My requests.
  3. Log back in as staff and set the request to Completed.
  4. Log in as Ana again and open My requests.
- Expected result: Ana sees In Progress after step 2 and Completed after step 4. Staff sees "Request #N was updated." after each update.
- Note: Nothing is sent to the requester; they only see the status when they open the page (Known issue against FR-5).
- Actual result:
- Pass/Fail:

### TC-09 Status update keeps the assignee
- Requirement: FR-4, FR-6 | Category: Normal | Priority: Must
- Precondition: A request is assigned to Maintenance Staff with status Pending. Logged in as staff or admin.
- Test data: Status changed to In Progress; the assign dropdown is left alone.
- Steps:
  1. Open Manage requests.
  2. Change only the status to In Progress.
  3. Save the update.
- Expected result: The status becomes In Progress and the assignee is still Maintenance Staff.
- Actual result:
- Pass/Fail:

### TC-10 Reports show correct counts
- Requirement: FR-7 | Category: Normal | Priority: Could
- Precondition: At least three requests exist, with different statuses. Logged in as admin.
- Test data: None.
- Steps:
  1. Open Manage requests and count the requests in each status.
  2. Open the Reports page.
- Expected result: Total equals the number of requests. Pending + In Progress + Completed equals Total. The list shows every request.
- Actual result:
- Pass/Fail:

### TC-11 Submit a request using only the keyboard
- Requirement: NFR-3 | Category: Accessibility | Priority: Must
- Precondition: Logged in as Ana. Do not touch the mouse.
- Test data: Same as TC-01.
- Steps:
  1. Use Tab to move to New request and press Enter.
  2. Tab through the form, type each field, and use the arrow keys to choose the category and priority.
  3. Tab to the submit button and press Enter.
- Expected result: Every control can be reached with Tab in a sensible order, the focused control is visibly marked, and the request is submitted.
- Actual result:
- Pass/Fail:

### TC-12 Visible labels on every field
- Requirement: NFR-3 | Category: Accessibility | Priority: Must
- Precondition: Not logged in for Login and Register; logged in as Ana for New request.
- Test data: None.
- Steps:
  1. Open Login, Register and New request.
  2. Check every input and dropdown for a visible label (not only placeholder text).
  3. Click each label.
- Expected result: Every field has a visible text label, and clicking a label puts the cursor in its field.
- Actual result:
- Pass/Fail:

### TC-13 Records survive a server restart
- Requirement: NFR-5 | Category: Normal | Priority: Must
- Precondition: Ana has at least one request.
- Test data: None.
- Steps:
  1. Stop the server with Ctrl+C.
  2. Start it again with npm start.
  3. Log in as Ana and open My requests.
- Expected result: Ana's requests are still listed with the same numbers and statuses.
- Actual result:
- Pass/Fail:

### TC-14 One student cannot open another student's request
- Requirement: NFR-6, NFR-4 | Category: Security | Priority: Must
- Precondition: Ana owns request #1. Logged in as Marco (s2@my.cspc.edu.ph).
- Test data: URL http://localhost:3000/requests/1
- Steps:
  1. Type the URL into the address bar.
  2. Press F12, open the Network tab, and reload.
- Expected result: HTTP 403. The page says "Access denied" and "You can only view your own requests." No request details or contact information are shown.
- Actual result:
- Pass/Fail:

### TC-15 Logged-out visitor is sent to the login page
- Requirement: NFR-6 | Category: Security | Priority: Must
- Precondition: A private browser window with no session.
- Test data: URLs /dashboard, /requests/mine, /requests/1, /requests/manage, /reports, /admin/users
- Steps:
  1. Open each URL, one at a time.
- Expected result: Each one redirects to /login and shows "Please log in to continue." No request data is shown.
- Actual result:
- Pass/Fail:

### TC-16 Wrong role is refused
- Requirement: NFR-6 | Category: Security | Priority: Must
- Precondition: Logged in as Ana, then as staff@gmail.com.
- Test data: URLs /requests/manage, /reports, /admin/users (as Ana); /admin/users and /requests/new (as staff)
- Steps:
  1. As Ana, open the three URLs.
  2. Log out, log in as staff, and open the two URLs.
- Expected result: Every page returns HTTP 403 with "You do not have permission to access this page."
- Actual result:
- Pass/Fail:

### TC-17 Registration refuses privileged roles
- Requirement: NFR-6, NFR-4 | Category: Security | Priority: Must
- Precondition: Not logged in.
- Test data: Name "Test Staff"; email s3@my.cspc.edu.ph; password TestPass123!
- Steps:
  1. Open /register and read the role choices.
  2. Register with the role Maintenance Staff.
  3. Register again with a different email, using DevTools to change the role value to admin.
- Expected result: Only the requester role can be chosen. A staff or admin value is refused (HTTP 400) with an error message, and no account is created.
- Actual result:
- Pass/Fail:

### TC-18 Wrong password
- Requirement: NFR-7 | Category: Negative | Priority: Must
- Precondition: Not logged in.
- Test data: Email s1@my.cspc.edu.ph; password WrongPass1!
- Steps:
  1. Open /login, enter the data, and submit.
- Expected result: HTTP 401 with "Invalid email or password." You are not logged in.
- Actual result:
- Pass/Fail:

### TC-19 Empty credentials
- Requirement: NFR-7 | Category: Negative | Priority: Must
- Precondition: Not logged in.
- Test data: Both fields empty. If the browser blocks the submit, remove the required attribute in DevTools first.
- Steps:
  1. Open /login and submit with both fields empty.
- Expected result: HTTP 400 with "Enter both your email and password."
- Actual result:
- Pass/Fail:

### TC-20 Logout ends the session
- Requirement: NFR-7 | Category: Security | Priority: Must
- Precondition: Logged in as Ana.
- Test data: URL /requests/mine
- Steps:
  1. Click the log out button.
  2. Press the browser's Back button, then refresh.
  3. Type /requests/mine into the address bar.
- Expected result: After the refresh and after step 3, you are sent to /login with "Please log in to continue." No private data is shown.
- Actual result:
- Pass/Fail: