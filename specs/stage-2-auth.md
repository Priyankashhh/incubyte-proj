# Stage 2: Auth
> **Spec Status:** Documented retroactively after implementation and verified against existing tests.

## 1. Overview & Goal (Why & What)
Users register and log in with email and password; a JWT protects every other endpoint, and admin rights can only be granted from the server.

## 2. Dependencies & Scope
- Depends on: Stage 1; `users` table.
- Out of scope: refresh tokens, password reset, logout endpoint, rate limiting, user management.

## 3. Functional Requirements & Interfaces
- `POST /api/auth/register` (public): 201 `{id, name, email, role}`; 409 taken email; 422 invalid input.
- `POST /api/auth/login` (public): 200 `{access_token, token_type, role}`; 401 bad credentials.
- Dependencies for other routes: `current_user` (401), `require_admin` (403).
- CLI: `uv run python -m app.scripts.create_admin EMAIL NAME` (password prompted).
- Data: `users(id, name, email unique, password_hash, role, created_at)`.
- Files: `app/security.py`, `app/api/{auth,deps}.py`, `app/schemas/auth.py`, `app/services/auth_service.py`, `app/repositories/user_repository.py`, `app/errors.py`.

## 4. Constraints & Implementation Rules
- Passwords: bcrypt, 8 to 72 **bytes**. Name: 1 to 100 characters. Email trimmed and lowercased.
- Public registration always creates `user`.
- JWT is HS256 with `exp` and `sub`, 60 minutes; the role is read from the database on each request.
- Errors are `{"detail": "<string>"}` and never echo the password.

## 5. Edge Cases
- `role: "admin"` in the register body: ignored.
- Unknown email, wrong password, over-long password: the same 401 message.
- Missing, expired, forged or deleted-user token: 401.
- NUL or lone surrogate characters: 422 or 401, never 500.
- `create_admin` on an existing email: refused, account unchanged.

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S2-01 | Register creates a normal user | `tests/test_auth.py::test_register_creates_a_normal_user` | Register in `/docs`: 201, role `user` | [ ] |
| S2-02 | Password stored as a bcrypt hash | `tests/test_auth.py::test_register_stores_a_bcrypt_hash_not_the_password` | Inspect `users.password_hash`: starts `$2b$` | [ ] |
| S2-03 | Registration cannot create an admin | `tests/test_auth.py::test_register_cannot_create_an_admin` | Register with `"role": "admin"`: role is `user` | [ ] |
| S2-04 | Email unique, ignoring case and spaces | `tests/test_auth.py::test_register_rejects_an_email_that_is_already_taken`<br>`tests/test_auth.py::test_register_treats_email_case_and_spaces_as_the_same_address` | Register `A@x.com` then `a@x.com`: 409 | [ ] |
| S2-05 | Input limits (name, email, password bytes) | `tests/test_auth.py::test_register_rejects_invalid_input`<br>`tests/test_auth.py::test_register_accepts_passwords_at_the_limits` | Try a 7-character password: 422; 8: 201 | [ ] |
| S2-06 | 422 has a string `detail` without the password | `tests/test_auth.py::test_validation_errors_use_a_string_detail_without_echoing_the_password` | Read the body of the 422 above | [ ] |
| S2-07 | Login returns token and role | `tests/test_auth.py::test_login_returns_a_token_and_the_role` | Log in, paste the token into Authorize | [ ] |
| S2-08 | Bad credentials give one 401 message | `tests/test_auth.py::test_login_rejects_bad_credentials_with_one_message` | Wrong password and unknown email: same body | [ ] |
| S2-09 | Unstorable characters are not a 500 | `tests/test_auth.py::test_unstorable_characters_are_refused_not_a_server_error` | Send `\u0000` in the name: 422 | [ ] |
| S2-10 | Only a valid token of an existing user is accepted | `tests/test_auth_deps.py::test_a_valid_token_identifies_the_user`<br>`tests/test_auth_deps.py::test_no_token_is_refused`<br>`tests/test_auth_deps.py::test_bad_tokens_are_refused`<br>`tests/test_auth_deps.py::test_a_token_of_a_deleted_user_is_refused` | Call `GET /api/events` with no token and with a junk token: 401 | [ ] |
| S2-11 | Admin routes follow the database role | `tests/test_auth_deps.py::test_admin_routes_follow_the_role_in_the_database`<br>`tests/test_auth_deps.py::test_admin_routes_refuse_anonymous_requests` | Create an event as a normal user: 403 | [ ] |
| S2-12 | `create_admin` makes admins safely | `tests/test_create_admin.py::test_create_admin_makes_an_account_that_logs_in_as_admin`<br>`tests/test_create_admin.py::test_create_admin_applies_the_registration_rules`<br>`tests/test_create_admin.py::test_create_admin_does_not_take_over_an_existing_account`<br>`tests/test_create_admin.py::test_the_command_reports_the_outcome_without_printing_the_password` | Run the script, log in: role `admin` | [ ] |
