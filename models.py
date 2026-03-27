from sqlalchemy import Column, String, Integer, JSON, DateTime
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    intent_vector = Column(JSON, nullable=True)
    sync_session_id = Column(String, index=True, nullable=True)

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True)
    item_id = Column(String, index=True)
    interaction_type = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
