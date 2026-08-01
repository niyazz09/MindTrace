import asyncio
import pytest
import pytest_asyncio
from httpx import AsyncClient
from mongomock_motor import AsyncMongoMockClient
from typing import AsyncGenerator
from app.main import app
from app.core.config import settings
from app.db.session import db_helper
from app.api.deps import get_db, get_ai_provider
from app.ai.provider import AIProvider

TEST_DB_NAME = "mindtrace_test"

class MockAIProvider(AIProvider):
    """Mock AI Companion provider returning pre-determined schema JSON strings."""
    async def generate_reflection(
        self, mood: int, mood_label: str, tags: list[str], note: str, top_insight: str
    ) -> str:
        import json
        return json.dumps({
            "reflection": "Mock test reflection support response.",
            "analysis": {
                "emotion": "contentment",
                "stress_level": 2,
                "energy_level": 8,
                "positives": ["Mock positive feedback"],
                "concerns": [],
                "recommendations": ["Enjoy testing the system!"]
            }
        })
        
    async def chat_stream(
        self, 
        user_message: str, 
        history: list[dict], 
        context_snapshot: dict,
        ai_style: str | None = None,
        ai_length: str | None = None,
        ai_tone: str | None = None
    ) -> AsyncGenerator[str, None]:
        yield "Mock stream token 1 "
        yield "Mock stream token 2"

        
    async def generate_greeting(self, context_summary: str) -> str:
        return "Welcome to test mode."
        
    async def generate_weekly_report(self, entries_summary: str) -> str:
        import json
        return json.dumps({
            "narrative": "A peaceful test week.",
            "insights": [{"type": "success", "text": "Testing passed!"}]
        })
        
    async def extract_tags(self, note: str) -> list[str]:
        return ["test"]

    async def analyze_text(self, note: str) -> str:
        import json
        return json.dumps({
            "mood": 4,
            "tags": ["social", "sleep"],
            "reflection": "Mock test reflection support response.",
            "analysis": {
                "emotion": "contentment",
                "stress_level": 2,
                "energy_level": 8,
                "positives": ["Mock positive feedback"],
                "concerns": [],
                "recommendations": ["Enjoy testing the system!"]
            }
        })

@pytest.fixture(scope="session")

def event_loop():
    """Setup session-wide asyncio event loop."""
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    yield loop
    loop.close()

@pytest.fixture(scope="session")
def mock_db():
    """Provide an in-memory mocked MongoDB database instance."""
    client = AsyncMongoMockClient()
    return client[TEST_DB_NAME]

@pytest_asyncio.fixture(scope="session", autouse=True)
async def initialize_test_db(mock_db):
    """Mock DatabaseHelper connection lifecycles to bypass socket connections in test execution."""
    async def mock_connect():
        db_helper.client = mock_db.client
        db_helper.db = mock_db
        
    async def mock_close():
        pass
        
    db_helper.connect_to_mongo = mock_connect
    db_helper.close_mongo_connection = mock_close
    yield

@pytest_asyncio.fixture(autouse=True)
async def clean_collections(mock_db):
    """Deletes all collection contents before each individual test case runs to maintain database isolation."""
    collections = await mock_db.list_collection_names()
    for col in collections:
        if not col.startswith("system."):
            await mock_db[col].delete_many({})

@pytest_asyncio.fixture
async def client(mock_db) -> AsyncGenerator[AsyncClient, None]:
    """Provides a configured async TestClient injecting mock database and AI dependencies."""
    async def override_get_db():
        yield mock_db

    async def override_get_ai_provider():
        return MockAIProvider()
        
    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_ai_provider] = override_get_ai_provider
    
    # Async HTTP client context
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
        
    app.dependency_overrides.clear()
