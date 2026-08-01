import logging
import pymongo
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase, AsyncIOMotorCollection
from app.core.config import settings

logger = logging.getLogger("uvicorn.error")

class DatabaseHelper:
    """
    Manages the lifecycle of the Motor Async MongoDB client and database connection.
    Encapsulates connection details and exposes typed collections.
    """
    def __init__(self) -> None:
        self.client: AsyncIOMotorClient | None = None
        self.db: AsyncIOMotorDatabase | None = None

    @property
    def database(self) -> AsyncIOMotorDatabase:
        """
        Safely retrieve the active database instance.
        Raises RuntimeError if connection has not been initialized.
        """
        if self.db is None:
            raise RuntimeError("Database has not been initialized.")
        return self.db

    # Typed collection properties
    @property
    def users(self) -> AsyncIOMotorCollection:
        """Access the users collection."""
        return self.database["users"]

    @property
    def journals(self) -> AsyncIOMotorCollection:
        """Access the journals collection."""
        return self.database["journals"]

    @property
    def chat_sessions(self) -> AsyncIOMotorCollection:
        """Access the chat_sessions collection."""
        return self.database["chat_sessions"]

    @property
    def chat_messages(self) -> AsyncIOMotorCollection:
        """Access the chat_messages collection."""
        return self.database["chat_messages"]

    @property
    def weekly_reports(self) -> AsyncIOMotorCollection:
        """Access the weekly_reports collection."""
        return self.database["weekly_reports"]

    async def connect_to_mongo(self) -> None:
        """Instantiate client, connection mapping, and initialize index structures."""
        logger.info("Initializing MongoDB connection client with production-friendly settings...")
        try:
            self.client = AsyncIOMotorClient(
                settings.MONGODB_URL,
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=5000,
                socketTimeoutMS=5000,
                maxPoolSize=100
            )
            self.db = self.client[settings.DATABASE_NAME]
            # Simple ping command to verify connection
            await self.client.admin.command('ping')
            logger.info(f"MongoDB connection established. Database: {settings.DATABASE_NAME}")
            
            # Auto-run startup index creations
            await self.create_indexes()
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise RuntimeError("Failed to initialize MongoDB connection") from e

    async def close_mongo_connection(self) -> None:
        """Cleanly close client connections on application shutdown."""
        if self.client:
            logger.info("Closing MongoDB connection client...")
            self.client.close()
            self.client = None
            self.db = None
            logger.info("MongoDB connection closed successfully.")

    async def create_indexes(self) -> None:
        """Create startup index constraints for data integrity."""
        logger.info("Verifying and building startup database indexes...")
        try:
            # Users: Unique Email index
            await self.users.create_index(
                [("email", pymongo.ASCENDING)],
                unique=True,
                name="ux_users_email"
            )
            
            # Journals: Compound (user_id, date) Unique index
            await self.journals.create_index(
                [("user_id", pymongo.ASCENDING), ("date", pymongo.ASCENDING)],
                unique=True,
                name="ux_journals_user_id_date"
            )
            logger.info("Startup database indexes created successfully.")
        except Exception as e:
            logger.error(f"Index creation failed: {e}")
            raise RuntimeError("Failed to initialize database indexes") from e

db_helper = DatabaseHelper()
