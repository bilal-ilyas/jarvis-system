from sqlalchemy import Column, String, JSON, DateTime, LargeBinary
from sqlalchemy.dialects.postgresql import UUID
import uuid
import datetime
from app.db.session import Base
from pgvector.sqlalchemy import Vector

class UserProfile(Base):
    __tablename__ = "user_profiles"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    habits = Column(JSON, default={})
    interests = Column(JSON, default=[])
    characteristics = Column(JSON, default={})
    updated_at = Column(DateTime, default=datetime.datetime.utcnow)

class SemanticMemory(Base):
    __tablename__ = "semantic_memory"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    content = Column(String)
    embedding = Column(Vector(1536)) # Assuming OpenAI or similar embedding size
    metadata = Column(JSON)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class FinancialLedger(Base):
    __tablename__ = "financial_ledger"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    stream_type = Column(String) # Shopify, Crypto, etc.
    amount = Column(LargeBinary) # Encrypted amount
    currency = Column(String, default="USD")
    transaction_date = Column(DateTime, default=datetime.datetime.utcnow)
