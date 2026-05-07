"""
Database configuration and session management.
Uses SQLAlchemy with PostgreSQL via psycopg2.
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,       # Verify connections before using from pool
    pool_size=10,             # Max connections in pool
    max_overflow=20,          # Extra connections beyond pool_size
    echo=settings.DEBUG,      # Log SQL queries in debug mode
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for all ORM models
Base = declarative_base()


def get_db():
    """Dependency that provides a database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """Create all tables in the database (used on startup)."""
    from app.models import user, project, task  # noqa: import triggers model registration
    Base.metadata.create_all(bind=engine)
