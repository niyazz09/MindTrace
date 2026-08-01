import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_user_registration_success(client: AsyncClient):
    payload = {
        "email": "seeker@mindtrace.com",
        "username": "seeker_one",
        "password": "strongpassword123"
    }
    response = await client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    
    data = response.json()
    assert data["email"] == "seeker@mindtrace.com"
    assert data["username"] == "seeker_one"
    assert "id" in data
    assert "hashed_password" not in data  # Ensure security: never leak hashes

@pytest.mark.asyncio
async def test_user_registration_invalid_email(client: AsyncClient):
    payload = {
        "email": "invalid-email-format",
        "username": "seeker_one",
        "password": "strongpassword123"
    }
    response = await client.post("/api/v1/auth/register", json=payload)
    # Pydantic EmailStr should reject this with 422
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_user_registration_duplicate_email(client: AsyncClient):
    payload = {
        "email": "seeker@mindtrace.com",
        "username": "seeker_one",
        "password": "strongpassword123"
    }
    # Register first time
    res1 = await client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201
    
    # Register second time
    res2 = await client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 400
    assert "Email already registered" in res2.json()["detail"]

@pytest.mark.asyncio
async def test_user_login_success(client: AsyncClient):
    # Register user first
    reg_payload = {
        "email": "seeker@mindtrace.com",
        "username": "seeker_one",
        "password": "strongpassword123"
    }
    await client.post("/api/v1/auth/register", json=reg_payload)
    
    # Login
    login_payload = {
        "email": "seeker@mindtrace.com",
        "password": "strongpassword123"
    }
    response = await client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 200
    
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "seeker@mindtrace.com"

@pytest.mark.asyncio
async def test_user_login_invalid_credentials(client: AsyncClient):
    # Try logging in with non-existent email
    login_payload = {
        "email": "fake@mindtrace.com",
        "password": "wrongpassword123"
    }
    response = await client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 401
    assert "Invalid password or email" in response.json()["detail"]
