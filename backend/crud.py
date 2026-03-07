from sqlalchemy.orm import Session
import models, schemas
import uuid

# --- Users ---
def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    fake_hashed_password = user.password + "notreallyhashed"
    api_key = f"bf_{uuid.uuid4().hex}"
    db_user = models.User(email=user.email, full_name=user.full_name, hashed_password=fake_hashed_password, api_key=api_key)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- Brand Profile ---
def get_brand_profile(db: Session, user_id: int):
    return db.query(models.BrandProfile).filter(models.BrandProfile.owner_id == user_id).first()

def create_or_update_brand_profile(db: Session, profile: schemas.BrandProfileCreate, user_id: int):
    db_profile = get_brand_profile(db, user_id)
    if db_profile:
        for key, value in profile.model_dump().items():
            setattr(db_profile, key, value)
    else:
        db_profile = models.BrandProfile(**profile.model_dump(), owner_id=user_id)
        db.add(db_profile)
    
    db.commit()
    db.refresh(db_profile)
    return db_profile

# --- Campaigns ---
def get_campaigns(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Campaign).filter(models.Campaign.owner_id == user_id).offset(skip).limit(limit).all()

def create_campaign(db: Session, campaign: schemas.CampaignCreate, user_id: int):
    db_campaign = models.Campaign(**campaign.model_dump(), owner_id=user_id)
    db.add(db_campaign)
    db.commit()
    db.refresh(db_campaign)
    return db_campaign

# --- Generated Images ---
def get_images(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.GeneratedImage).filter(models.GeneratedImage.owner_id == user_id).offset(skip).limit(limit).all()

def create_image(db: Session, image: schemas.GeneratedImageCreate, user_id: int):
    db_image = models.GeneratedImage(**image.model_dump(), owner_id=user_id)
    db.add(db_image)
    db.commit()
    db.refresh(db_image)
    return db_image

# --- Assets ---
def get_assets(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Asset).filter(models.Asset.owner_id == user_id).offset(skip).limit(limit).all()

def create_asset(db: Session, asset: schemas.AssetCreate, file_url: str, user_id: int):
    db_asset = models.Asset(**asset.model_dump(), file_url=file_url, owner_id=user_id)
    db.add(db_asset)
    db.commit()
    db.refresh(db_asset)
    return db_asset
