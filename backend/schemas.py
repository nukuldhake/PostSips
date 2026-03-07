from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# --- Token ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- User ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

# --- BrandProfile ---
class BrandProfileBase(BaseModel):
    brand_name: Optional[str] = None
    industry: Optional[str] = None
    target_audience: Optional[str] = None
    brand_tone: Optional[str] = None
    brand_description: Optional[str] = None

class BrandProfileCreate(BrandProfileBase):
    pass

class BrandProfile(BrandProfileBase):
    id: int
    owner_id: int

    class Config:
        from_attributes = True

# --- Asset ---
class AssetBase(BaseModel):
    file_name: str
    file_type: str
    file_size_bytes: int
    tags: Optional[str] = None

class AssetCreate(AssetBase):
    pass

class Asset(AssetBase):
    id: int
    upload_date: datetime
    file_url: str
    owner_id: int

    class Config:
        from_attributes = True

# --- Campaign ---
class CampaignBase(BaseModel):
    title: str
    platform: str
    content: str
    status: str

class CampaignCreate(CampaignBase):
    pass

class CampaignGenerateRequest(BaseModel):
    title: str
    type: str
    platform: str
    tone: str
    key_message: Optional[str] = None

class Campaign(CampaignBase):
    id: int
    created_at: datetime
    owner_id: int

    class Config:
        from_attributes = True

# --- GeneratedImage ---
class GeneratedImageBase(BaseModel):
    prompt: str
    style: str
    resolution: str
    image_url: str

class GeneratedImageCreate(GeneratedImageBase):
    pass

class ImageGenerateRequest(BaseModel):
    prompt: str
    style: str
    resolution: str
    creativity: Optional[int] = 75

class GeneratedImage(GeneratedImageBase):
    id: int
    created_at: datetime
    owner_id: int

    class Config:
        from_attributes = True

# --- Notification ---
class NotificationBase(BaseModel):
    title: str
    description: str
    type: str # success, info, warning, calendar

class NotificationCreate(NotificationBase):
    pass

class Notification(NotificationBase):
    id: int
    is_read: bool
    created_at: datetime
    owner_id: int

    class Config:
        from_attributes = True
