# Stage 7: README and Submission
> **Spec Status:** Written prior to implementation — Spec-Driven Development.

## 1. Overview & Goal (Why & What)
A reviewer can understand, run and judge the project from the repository alone.

## 2. Dependencies & Scope
- Depends on: Stages 1 to 6 complete and live.
- Out of scope: new features, separate documentation site.

## 3. Functional Requirements & Interfaces
- `README.md`: what it is, live URLs, demo admin login, setup from a fresh clone, `create_admin` command, screenshots, test report, "My AI Usage".
- `prompts/`: every AI session, unedited.
- Files: `README.md`, `prompts/`, screenshots folder.

## 4. Constraints & Implementation Rules
- Test report is real output from the final commit.
- The AI Usage reflection is written by the author; the assistant drafts facts only.
- No secrets in the README or transcripts; the demo admin password is the only published credential.
- History is never squashed, rebased or amended; AI commits carry the co-author trailer.

## 5. Edge Cases
- A README step fails on a fresh clone: fix the README and repeat from scratch.
- A transcript contains a secret: stop and ask, then rotate the secret (the transcript stays unedited).

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S7-01 | Setup works from a fresh clone | None (manual only) | Clone to a temp folder, follow only the README | [ ] |
| S7-02 | Live URLs and demo admin listed | None (manual only) | Click each link, log in | [ ] |
| S7-03 | Screenshots of the main screens | None (manual only) | View the README on GitHub | [ ] |
| S7-04 | Test report included | None (manual only) | Compare with a fresh test run | [ ] |
| S7-05 | "My AI Usage" section | None (manual only) | Read it: it is your own reflection | [ ] |
| S7-06 | All sessions in `prompts/` | None (manual only) | Compare with the local session files | [ ] |
| S7-07 | Red-green history and co-author trailers | None (manual only) | Read `git log` | [ ] |

## 7. Verification Notes (2026-12-13)
- Fresh clone at `19bc3aa`: ruff clean, 171 backend tests (94% coverage), 72 frontend tests, build succeeded. `create_admin`, `seed_demo` and the two dev servers were not run there (S7-01 stays unchecked).
- Live check (2026-12-13): `/api/health` and `/docs` answer 200, a Vercel deep link loads, CORS allows the Vercel origin and the bundle calls the Render API. No login was tried. S7-02: the author chose not to publish a demo admin password, so the README lists live URLs only.
- S7-06: the Stage 6 transcript was missing and four others were cut short; all were copied in full from the local session files. The Stage 7 transcript is still to be exported when the session ends. Gemini sessions are listed as public share links in `prompts/gemini-share-links.md`.
