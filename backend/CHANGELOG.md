# Changelog
All notable changes to the MindTrace backend will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [0.8.0] - 2026-08-01
### Added
- Weekly wellbeing reports generation service tier (`app/services/report.py`).
- Integrated structured report models in `app/ai/schemas.py`.
- Concrete `ReportRepository` (`app/repositories/report.py`) managing weekly reports persistence.
- Weekly report REST endpoints (`/weekly`, `/`) under `app/api/routes/reports.py`.
- Registered reports router inside `app/main.py`.
- Non-paginated query utility `get_entries_in_range` inside `JournalRepository` to retrieve weekly date windows.

### Changed
- Configured `generate_weekly_report` in `GroqProvider` to return structured JSON mapping the narrative and insight patterns directly.
- Refactored `ChatService.handle_message_flow` to save a metadata intervention flag (`"[CRISIS_INTERVENTION]"`) in database message logs upon detecting self-harm keywords, decoupling the specific text representations from storage parameters.

## [0.7.0] - 2026-07-31
### Added
- Context-aware greeting and message streaming service tier (`app/services/chat.py`).
- Dynamic prompt grounding context builder (`app/ai/context_builder.py`) synthesizing check-in history summaries.
- Server-side crisis keyword scanner (`app/utils/crisis_detection.py`) intercepting critical messages before querying model pipelines.
- Chat session schema validations (`app/schemas/chat.py`).
- Chat endpoints (`/session`, `/message`) under `app/api/routes/chat.py` returning Server-Sent Events (SSE).
- Registered chat router inside `app/main.py`.
- Concrete `ChatRepository` (`app/repositories/chat.py`) managing conversational persistent states.

## [0.6.0] - 2026-07-31
### Added
- Structured AI Schema Models (`app/ai/schemas.py`) utilizing nested Pydantic classes to validate reflection and metadata metrics.
- JSON response cleaner and parser utility (`app/ai/parser.py`) supporting robust error handling and markdown extraction.
- Fully implemented `GroqProvider` (`app/ai/groq_provider.py`) implementing the `AIProvider` contract.
- Added connection settings to `GroqProvider` configuring response type constraints to enforce JSON objects directly from Llama 3 models.
- Implemented an automated fallback mock mode in `GroqProvider` so developers can run, test, and query the backend locally without providing actual API credentials.

### Changed
- Refactored `JournalEntry` domain entity and `JournalRepository` persistence layer to map and store `ai_analysis` documents.
- Updated `JournalService.analyze_journal` to decode structured responses from the AI Provider, extracting and saving both the Warm Reflection and analysis metadata metrics concurrently.

## [0.5.0] - 2026-07-31
### Added
- Dashboard analytics aggregation service tier (`app/services/dashboard.py`).
- Streak calculation helper (current and historical longest streak tracking).
- Mood distribution mapping and tag frequency metrics.
- Dashboard HTTP route endpoint (`/api/v1/dashboard/`).
- Registered dashboard router inside `app/main.py`.

### Changed
- Refactored `JournalService` to support background task execution for AI reflection pipelines.
- Integrated `AIProvider` dependency injection inside `JournalService` constructor.
- Configured immutable domain entity replacements during patches instead of mutating properties directly.
- Implemented document soft deletion (filtering `deleted=True` items in repository queries).
- Extended `JournalRepository` to retrieve complete journal logs without pagination constraints for stats processing.

## [0.4.0] - 2026-07-31
### Added
- Journal Entry business logic service layer (`app/services/journal.py`).
- Security ownership checks in service tier ensuring cross-user log isolation.
- Daily check-in constraint validation (one entry per user per day max).
- Placeholder AI hook pipeline ready for future Groq model reflections.
- Complete set of CRUD route endpoints (`/`, `/today`, `/{entry_id}`) under `app/api/routes/journals.py`.
- Integrated journals router maps inside `app/main.py`.

## [0.3.0] - 2026-07-31
### Added
- Database-agnostic Domain Entities (`app/entities/user.py` and `app/entities/journal.py`).
- Concrete database repositories (`UserRepository` and `JournalRepository`) implementing mapping logic between domain entities and BSON documents.
- User authentication service layer (`app/services/auth.py`) handling registration and login business rules.
- Password security hashing and JWT verification helpers (`app/core/security.py`).
- Dependency injection provider (`get_current_user` in `app/api/deps.py`) to validate JWT tokens and yield user entities.
- Auth endpoints `/register` and `/login` under `app/api/routes/auth.py`.
- Re-introduced Pydantic `EmailStr` formatting checks via `email-validator` library.

## [0.2.0] - 2026-07-31
### Added
- MongoDB asynchronous connection management (`app/db/session.py`) using Motor client.
- Application context lifetime hook handlers in `app/main.py` initiating and closing connection sessions.
- Database dependency injection utility provider (`app/api/deps.py`).
- Enhanced `/health` check routing verifying connection ping availability to MongoDB.

## [0.1.0] - 2026-07-31
### Added
- Core backend skeleton with FastAPI.
- Complete domain architectural directory structure (Router -> Service -> Repository -> MongoDB).
- Abstract `AIProvider` contract layer with `GroqProvider` implementing mock placeholders.
- Dedicated `app/exceptions/` modules separating auth, database, AI, and journal domains.
- Shared top-level utilities: enums, types, response envelopes, and pagination models.
- Architectural design records and schema documentation maps under `backend/docs/`.
