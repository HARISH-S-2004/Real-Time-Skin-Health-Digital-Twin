from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import ConnectionFailure
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db = Database()

async def connect_to_mongo():
    """Connect to MongoDB"""
    try:
        db.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            maxPoolSize=10,
            minPoolSize=1,
            serverSelectionTimeoutMS=5000
        )
        
        # Test connection
        await db.client.admin.command('ping')
        
        db.db = db.client[settings.DATABASE_NAME]
        
        # Create indexes
        await create_indexes()
        
        logger.info(f"✅ Connected to MongoDB: {settings.DATABASE_NAME}")
        
    except ConnectionFailure as e:
        logger.error(f"❌ Could not connect to MongoDB: {e}")
        raise

async def close_mongo_connection():
    """Close MongoDB connection"""
    if db.client:
        db.client.close()
        logger.info("MongoDB connection closed")

async def create_indexes():
    """Create database indexes for better performance"""
    try:
        # Users collection indexes
        try:
            await db.db.users.create_index("email", unique=True)
        except Exception as e:
            logger.warning(f"Email index already exists or failed: {e}")
        
        await db.db.users.create_index("created_at")
        
        # Scans collection indexes
        await db.db.scans.create_index([("user_id", 1), ("created_at", -1)])
        await db.db.scans.create_index("created_at")
        
        # Products collection indexes
        await db.db.products.create_index("category")
        await db.db.products.create_index("name")
        
        # Specialists collection indexes (skip geospatial for now to avoid issues)
        # await db.db.specialists.create_index([("location", "2dsphere")])
        await db.db.specialists.create_index("specialty")
        
        logger.info("✅ Database indexes created")
    except Exception as e:
        logger.error(f"⚠️ Error creating indexes: {e}")
        # Don't raise - indexes are not critical for basic functionality

def get_database():
    """Dependency to get database instance"""
    return db.db
