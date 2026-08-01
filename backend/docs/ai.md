# MindTrace AI Architecture Documentation
> Engine: Groq API
> Mode: Streaming (Server-Sent Events)

## Context Window Optimization
Instead of pushing full raw user histories into system prompts, the backend computes a `context_snapshot` containing:
1. Average mood score
2. Top 3 emotional tags (frequency mapped)
3. Summary of last 3 journal check-in notes

This snapshot is updated *only* when a new check-in is logged, cutting down token costs per chat turn.

## Hot-Swappable AI Interface
All modules interact with `app.ai.provider.AIProvider` interface. The implementation `GroqProvider` can be replaced with `GeminiProvider` or `OpenAIProvider` by editing the dependency config.
