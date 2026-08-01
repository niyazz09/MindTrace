# MindTrace Architecture Documentation
> Focus: Hexagonal Architecture, Layer Isolation, and Provider Decoupling

## Component Layers Flow
```
Client (React / TypeScript)
       │
       ▼ (CORS, JSON payload)
Router (app/api/routes)
       │
       ▼ (Depends injection, payload validation via Pydantic)
Service (app/services)
       │
       ▼ (Core domain business logic, aggregates data)
Repository (app/repositories)
       │
       ▼ (Direct query calls via Motor Async Driver)
Database (app/db)
```

## Architectural Decoupling Rules
1. **Never import direct DB objects in Routers**: Routers request services, services command repositories, repositories talk to MongoDB.
2. **Abstract AI Layer**: The core business services query `AIProvider` abstractions. Groq or other engines are entirely hot-swappable.
3. **Domain Entities Isolation**: `app/entities/` contains core business domain data objects independent of database driver quirks. Persistence mapping lives inside `repositories/` and `schemas/`.
