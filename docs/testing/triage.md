# Laboratory 14 - Defect Triage Exercise

## 1. Triage Overview

This exercise evaluates the fifteen sample defects (H-01 to H-15) provided in the laboratory handout. These defects belong to another group's Campus Document Request System and are used only for the required triage activity.

The team has 16 hours available to fix defects. The defects are prioritized according to their severity, impact on users, security risks, and importance to the upcoming showcase.

- Total estimated fixing time: 27.75 hours
- Available fixing time: 16 hours
- Total deferred time: 11.75 hours

## 2. Ordered Triage Table

| Order | ID | Defect | Severity | Priority | Hours | Running Total |
|---:|---|---|---|---|---:|---:|
| 1 | H-01 | Student can access another student's request by changing its URL ID. | Critical | P1 | 2 | 2 |
| 2 | H-04 | Failed login attempts write the typed password to the server log. | Critical | P1 | 1 | 3 |
| 3 | H-05 | Request form has no CSRF protection. | Critical | P1 | 2 | 5 |
| 4 | H-11 | Database error page exposes stack traces, file paths, and database user information. | Critical | P1 | 1 | 6 |
| 5 | H-12 | Logout uses a GET link that can be triggered by another website. | Minor | P2 | 1 | 7 |
| 6 | H-07 | Refreshing after submission creates a duplicate request. | Major | P2 | 1.5 | 8.5 |
| 7 | H-10 | Focus outlines are removed from every page. | Minor | P2 | 0.5 | 9 |
| 8 | H-09 | Staff queue takes 9 seconds to load instead of the required 2 seconds. | Major | P2 | 4 | 13 |
| 9 | H-03 | Monthly report crashes when a month has no requests. | Major | P2 | 3 | 16 |

**--- 16-HOUR FIXING LIMIT REACHED ---**

| Order | ID | Defect | Severity | Priority | Hours | Running Total |
|---:|---|---|---|---|---:|---:|
| 10 | H-06 | Request status is displayed using color alone without text. | Minor | P3 | 1.5 | 17.5 |
| 11 | H-08 | Names containing the letter ñ appear incorrectly in CSV exports opened in Excel. | Minor | P3 | 2 | 19.5 |
| 12 | H-14 | Staff queue displays submission times 8 hours behind Philippine time. | Minor | P3 | 2 | 21.5 |
| 13 | H-13 | Long request purposes push the request table off-screen on phones. | Minor | P3 | 1 | 22.5 |
| 14 | H-02 | Login page heading contains the spelling error "Registar Office." | Trivial | P4 | 0.25 | 22.75 |
| 15 | H-15 | Bulk import fails for files containing more than 1,000 rows. | Minor | P4 | 5 | 27.75 |

## 3. Deferred Defects and Justifications

The following six defects are deferred because the available 16-hour fixing time has already been fully allocated to the nine higher-priority defects. Although these remaining defects require an additional 11.75 hours, they cannot be accommodated within the current fixing schedule.

| ID | Hours | Justification |
|---|---:|---|
| H-06 | 1.5 | Deferred because the status information is still displayed, although text labels are needed to improve accessibility. |
| H-08 | 2 | Deferred because the issue affects exported name formatting rather than the main request-processing functions. |
| H-14 | 2 | Deferred because the incorrect time display does not prevent staff from processing requests, although it may cause confusion. |
| H-13 | 1 | Deferred because the layout issue mainly affects smaller screens and does not prevent use on other screen sizes. |
| H-02 | 0.25 | Deferred because the spelling error is cosmetic and does not affect login functionality. |
| H-15 | 5 | Deferred because bulk import is planned for the next semester and is not needed for the upcoming showcase. |

**Total deferred time: 11.75 hours**

## 4. Deferred Defects from the Triage Exercise

The following items should be documented in the project's Known Issues section:

1. Request statuses are displayed using color without corresponding text labels.
2. Names containing the letter ñ may appear incorrectly in CSV exports opened in Excel.
3. Submission times in the staff queue may be displayed 8 hours behind Philippine time.
4. Long request purposes may cause the request table to overflow on mobile screens.
5. The login page heading contains a spelling error.
6. Bulk import may fail when processing files containing more than 1,000 rows. This feature is planned for the next semester.

## 5. Triage Conclusion

The team selected nine defects for fixing within the available 16-hour window. Critical security and information exposure issues were prioritized first, followed by defects affecting important system functions.

The remaining six defects, requiring 11.75 hours, were deferred because of the limited fixing time and their lower priority or reduced impact on the upcoming showcase.

This prioritization allows the team to focus on protecting user information, preventing unauthorized actions, and maintaining the reliability of the system's main functions.