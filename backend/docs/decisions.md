# MindTrace Architecture Decision Records (ADR)

## ADR-001: Layer Isolation & Router-to-DB Decoupling
* **Context**: Direct DB querying in route handlers causes coupling, making unit testing and swapping database engines painful.
* **Decision**: We enforce the architecture rule: **Router → Service → Repository → Database**. No controller accesses the MongoDB client directly. All DB operations are isolated in repositories.
* **Consequences**: Clearer boundaries, mocked repositories make unit testing fast, database logic sits in one place.

## ADR-002: Interface-Driven AI Service Integration
* **Context**: Locking the code to one AI API (e.g., Groq) prevents changing providers later.
* **Decision**: We define an abstract `AIProvider` base class (in `app/ai/provider.py`). All services consume `AIProvider`. The runtime instantiates a concrete subclass (`GroqProvider`).
* **Consequences**: Changing the AI backend requires only writing a new class inheriting from `AIProvider` and swapping the instance in our dependency injection.

## ADR-003: Separate Domain Entities from DB Serialization Documents
* **Context**: MongoDB dynamic objects can leak database-specific data (like ObjectIds) into the domain space, coupling the business tier to Mongo.
* **Decision**: `app/entities/` contains pure Python domain entities (mostly typed dataclasses or basic Pydantic structures). Raw MongoDB validation is performed in `app/schemas/` or repo maps.
* **Consequences**: High isolation. Domain entities remain unaffected if the persistence engine is swapped.
