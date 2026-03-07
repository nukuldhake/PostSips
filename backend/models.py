from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    api_key = Column(String, unique=True, index=True, nullable=True)
    is_active = Column(Boolean, default=True)

    # Relationships
    brand_profile = relationship("BrandProfile", back_populates="owner", uselist=False)
    assets = relationship("Asset", back_populates="owner")
    campaigns = relationship("Campaign", back_populates="owner")
    images = relationship("GeneratedImage", back_populates="owner")
    notifications = relationship("Notification", back_populates="owner")

class BrandProfile(Base):
    __tablename__ = "brand_profiles"

    id = Column(Integer, primary_key=True, index=True)
    brand_name = Column(String, index=True)
    industry = Column(String)
    target_audience = Column(String)
    brand_tone = Column(Text)
    brand_description = Column(Text)
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="brand_profile")

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    file_name = Column(String, index=True)
    file_type = Column(String) # e.g. 'image', 'document', 'video', 'archive'
    file_size_bytes = Column(Integer)
    upload_date = Column(DateTime, default=datetime.datetime.utcnow)
    file_url = Column(String) # path or s3 link
    tags = Column(String) # Comma separated list of tags
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="assets")

class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    platform = Column(String) # e.g. 'LinkedIn', 'Twitter'
    content = Column(Text)
    status = Column(String) # e.g. 'Draft', 'Published'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="campaigns")

class GeneratedImage(Base):
    __tablename__ = "generated_images"

    id = Column(Integer, primary_key=True, index=True)
    prompt = Column(Text)
    style = Column(String)
    resolution = Column(String)
    image_url = Column(String) # The URL to the S3 bucket or local file path
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="images")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(Text)
    type = Column(String) # success, info, warning, calendar
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="notifications")
