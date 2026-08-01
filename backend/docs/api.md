# MindTrace API Documentation
> Version: v1
> Endpoint Docs: /docs (Swagger UI)

## Authentication Endpoint Mapping
* `POST /api/v1/auth/register` - Instantiate user, hash passwords via Bcrypt, return JWT pair.
* `POST /api/v1/auth/login` - Verify password hashes, issue short-lived JWT access token + HTTP-Only cookie refresh token.
* `POST /api/v1/auth/refresh` - Validate refresh token cookie and cycle access token.

## Journal Endpoint Mapping
* `GET /api/v1/journals/` - Fetch user entries (paged, sorted desc).
* `POST /api/v1/journals/` - Save entry. Checks duplicate same-day constraints. Triggers AI reflection.
* `GET /api/v1/journals/today` - Checks if check-in has occurred today (blocks double-entry UX).

## Chat Endpoint Mapping
* `GET /api/v1/chat/session` - Setup/retrieve active session context.
* `POST /api/v1/chat/message` - Processes prompt, scans for crisis words, streams back SSE tokens.
