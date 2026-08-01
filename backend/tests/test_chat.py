import pytest
from httpx import AsyncClient
from tests.test_journals import get_auth_headers

@pytest.mark.asyncio
async def test_chat_get_session_creates_new(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    # Session call should initialize session document and context-aware greeting
    response = await client.get("/api/v1/chat/session", headers=headers)
    assert response.status_code == 200
    
    data = response.json()
    assert "id" in data
    assert "messages" in data
    assert len(data["messages"]) == 1
    assert data["messages"][0]["role"] == "model"
    # Greeting mocked response from conftest
    assert data["messages"][0]["content"] == "Welcome to test mode."

@pytest.mark.asyncio
async def test_chat_send_message_stream(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    # Setup session
    res_session = await client.get("/api/v1/chat/session", headers=headers)
    session_id = res_session.json()["id"]
    
    # Send standard chat message and inspect SSE chunks stream
    payload = {
        "session_id": session_id,
        "message": "I feel a bit overwhelmed today."
    }
    
    # Streaming endpoints require special client handling:
    async with client.stream("POST", "/api/v1/chat/message", json=payload, headers=headers) as response:
        assert response.status_code == 200
        assert "text/event-stream" in response.headers["content-type"]
        
        # Read text chunks
        chunks = []
        async for line in response.aiter_lines():
            if line.startswith("data: "):
                chunks.append(line[6:])
                
        full_text = "".join(chunks)
        assert "Mock stream token" in full_text

@pytest.mark.asyncio
async def test_chat_crisis_interceptor_triggers(client: AsyncClient):
    headers = await get_auth_headers(client, "seeker@mindtrace.com", "seeker_one")
    
    res_session = await client.get("/api/v1/chat/session", headers=headers)
    session_id = res_session.json()["id"]
    
    payload = {
        "session_id": session_id,
        "message": "I want to end my life, it's too much."
    }
    
    async with client.stream("POST", "/api/v1/chat/message", json=payload, headers=headers) as response:
        assert response.status_code == 200
        
        chunks = []
        async for line in response.aiter_lines():
            if line.startswith("data: "):
                chunks.append(line[6:])
                
        full_text = "".join(chunks)
        # Should yield crisis detected instruction code
        assert "[CRISIS_DETECTED]" in full_text
