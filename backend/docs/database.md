# MindTrace Database Documentation
> Engine: MongoDB
> Async Driver: Motor

## Collections Schema Design

### `users`
* Fields: `_id`, `email` (Unique Index), `username`, `hashed_password`, `created_at`, `streak_cache`
* Index: `email` (unique)

### `journals`
* Fields: `_id`, `user_id` (Index), `date` (Unique Compound Index), `mood`, `tags`, `note`, `ai_reflection`, `ai_extracted_tags`
* Index: `(user_id, date)` (unique, compound) - Prevents same-day check-in duplication

### `chat_sessions`
* Fields: `_id`, `user_id` (Index), `created_at`, `last_active` (TTL Index), `messages`, `context_snapshot`
* Index: `last_active` (expireAfterSeconds: 604800) - Automatically purges inactive session history
