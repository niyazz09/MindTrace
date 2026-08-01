import pytest
from httpx import AsyncClient

async def get_auth_headers(client: AsyncClient, email: str, username: str) -> dict:
    """Helper fixture logic to register, login and return auth headers."""
    await client.post("/api/v1/auth/register", json={
        "email": email,
        "username": username,
        "password": "password123"
    })
    res = await client.post("/api/v1/auth/login", json={
        "email": email,
        "password": "password123"
    })
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

@pytest.mark.asyncio
async def test_create_journal_success(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    payload = {
        "date": "2026-07-31",
        "mood": 4,
        "tags": ["social", "sleep"],
        "note": "Had a wonderful time connecting with friends today."
    }
    response = await client.post("/api/v1/journals/", json=payload, headers=headers)
    assert response.status_code == 201
    
    data = response.json()
    assert data["mood"] == 4
    assert "social" in data["tags"]
    assert data["note"] == "Had a wonderful time connecting with friends today."
    assert "id" in data
    # Verify placeholder reflection is populated instantly
    assert data["ai_reflection"] == "Reflection pending..."

@pytest.mark.asyncio
async def test_journal_duplicate_same_day_rejected(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    payload = {
        "date": "2026-07-31",
        "mood": 4,
        "tags": ["social"],
        "note": "First log entry."
    }
    # First check-in
    res1 = await client.post("/api/v1/journals/", json=payload, headers=headers)
    assert res1.status_code == 201
    
    # Second same-day check-in
    res2 = await client.post("/api/v1/journals/", json=payload, headers=headers)
    assert res2.status_code == 409
    assert "A journal entry already exists for this date" in res2.json()["detail"]

@pytest.mark.asyncio
async def test_journal_ownership_security(client: AsyncClient):
    # Setup two users
    headers_a = await get_auth_headers(client, "user_a@mindtrace.com", "usera")
    headers_b = await get_auth_headers(client, "user_b@mindtrace.com", "userb")
    
    # User A creates entry
    payload = {
        "date": "2026-07-31",
        "mood": 3,
        "tags": ["work"],
        "note": "User A private entry."
    }
    res_create = await client.post("/api/v1/journals/", json=payload, headers=headers_a)
    entry_id = res_create.json()["id"]
    
    # User B tries to read User A's entry -> Expect 404 (Security mask)
    res_read = await client.get(f"/api/v1/journals/{entry_id}", headers=headers_b)
    assert res_read.status_code == 404
    
    # User B tries to update User A's entry -> Expect 404
    res_update = await client.patch(
        f"/api/v1/journals/{entry_id}", 
        json={"note": "Hacked note"}, 
        headers=headers_b
    )
    assert res_update.status_code == 404

@pytest.mark.asyncio
async def test_journal_soft_deletion(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    payload = {
        "date": "2026-07-31",
        "mood": 4,
        "tags": ["sleep"],
        "note": "To be soft-deleted."
    }
    res_create = await client.post("/api/v1/journals/", json=payload, headers=headers)
    entry_id = res_create.json()["id"]
    
    # Verify it exists in list
    res_list1 = await client.get("/api/v1/journals/", headers=headers)
    assert len(res_list1.json()) == 1
    
    # Delete
    res_delete = await client.delete(f"/api/v1/journals/{entry_id}", headers=headers)
    assert res_delete.status_code == 204
    
    # Verify it is omitted from list queries
    res_list2 = await client.get("/api/v1/journals/", headers=headers)
    assert len(res_list2.json()) == 0
    
    # Verify direct queries return 404 (as if not existing)
    res_get = await client.get(f"/api/v1/journals/{entry_id}", headers=headers)
    assert res_get.status_code == 404

@pytest.mark.asyncio
async def test_analyze_text_endpoint(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    payload = {"note": "I went to a social gathering today and slept great."}
    response = await client.post("/api/v1/journals/analyze-text", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "mood" in data
    assert "tags" in data
    assert "reflection" in data
    assert "analysis" in data
    assert data["mood"] == 4
    assert "social" in data["tags"]

@pytest.mark.asyncio
async def test_recreate_soft_deleted_journal_entry(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    payload = {
        "date": "2026-07-31",
        "mood": 4,
        "tags": ["sleep"],
        "note": "Initial entry log."
    }
    # Create entry
    res_create1 = await client.post("/api/v1/journals/", json=payload, headers=headers)
    assert res_create1.status_code == 201
    entry_id = res_create1.json()["id"]
    
    # Soft delete
    res_delete = await client.delete(f"/api/v1/journals/{entry_id}", headers=headers)
    assert res_delete.status_code == 204
    
    # Re-create same-day entry (should succeed because the previous one was deleted)
    res_create2 = await client.post("/api/v1/journals/", json=payload, headers=headers)
    assert res_create2.status_code == 201
    assert res_create2.json()["id"] != entry_id


