# Round 1 Critique-to-Change Record

This document tracks the findings received from the counterpart group's Round 1 inspection and the actions taken to address them.

## Critique-to-Change Table

| Finding ID | Critique / Finding | Decision | GitHub Issue | Pull Request / Evidence | Status |
|---|---|---|---|---|---|
| IN-01 | `app.js` used a hardcoded fallback session secret when `SESSION_SECRET` was not configured. | Accepted and fixed. Removed the hardcoded fallback and added a configuration check requiring `SESSION_SECRET`. | [Issue #25](https://github.com/Yanii20/CampusCare/issues/25) | [PR #27](https://github.com/Yanii20/CampusCare/pull/27) — merged. All 18 automated tests passed on `main` after merging. | Resolved |

## Verification

- Removed the hardcoded fallback session secret from `app.js`.
- Added a check that stops the application from starting if `SESSION_SECRET` is not configured.
- Configured `SESSION_SECRET` in the local `.env` file, which is excluded from Git through `.gitignore`.
- Successfully started the application after configuring the session secret.
- Merged PR #27 into the `main` branch.
- Ran `npm test` after merging.
- All 18 automated tests passed with 0 failures.

## Remaining Items

No other findings from the received Round 1 inspection report are recorded in this document.

