from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    role = Column(String, default="user")
    company = Column(String, nullable=True)
    joined_date = Column(DateTime(timezone=True), server_default=func.now())
    theme_name = Column(String, default="sunshine")
    preferences = Column(JSON, default={})