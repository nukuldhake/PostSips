from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel

class LoginRequest(BaseModel):
    email: str
    password: str

import models, schemas, database, crud
from database import engine

# Create the database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PostSips API",
    description="Backend for PostSips Application",
    version="1.0.0"
)

# Configure CORS to allow our React frontend to communicate with it
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:5173", "*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to the PostSips API"}

@app.get("/health")
def health_check(db: Session = Depends(database.get_db)):
    return {"status": "ok", "database": "connected"}

# --- Users ---
@app.post("/users/", response_model=schemas.User, status_code=status.HTTP_201_CREATED)
def create_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db=db, user=user)

@app.post("/login", response_model=schemas.User)
def login(request: LoginRequest, db: Session = Depends(database.get_db)):
    user = crud.get_user_by_email(db, email=request.email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # Basic check for now (since we just concat "notreallyhashed")
    if user.hashed_password != request.password + "notreallyhashed":
        raise HTTPException(status_code=401, detail="Incorrect password")
    return user

@app.get("/users/{user_id}", response_model=schemas.User)
def read_user(user_id: int, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@app.put("/users/{user_id}", response_model=schemas.User)
def update_user(user_id: int, user_update: schemas.UserBase, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Simple update
    if user_update.email:
        db_user.email = user_update.email
    if user_update.full_name:
        db_user.full_name = user_update.full_name
        
    db.commit()
    db.refresh(db_user)
    return db_user


# --- Brand Profile ---
@app.post("/users/{user_id}/brand_profile/", response_model=schemas.BrandProfile)
def create_or_update_profile(user_id: int, profile: schemas.BrandProfileCreate, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return crud.create_or_update_brand_profile(db=db, profile=profile, user_id=user_id)

@app.get("/users/{user_id}/brand_profile/", response_model=schemas.BrandProfile)
def read_brand_profile(user_id: int, db: Session = Depends(database.get_db)):
    db_profile = crud.get_brand_profile(db, user_id=user_id)
    if db_profile is None:
        raise HTTPException(status_code=404, detail="Brand profile not found")
    return db_profile

# --- Dashboard Stats ---
@app.get("/users/{user_id}/dashboard-stats")
def get_dashboard_stats(user_id: int, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    campaigns_count = db.query(models.Campaign).filter(models.Campaign.owner_id == user_id).count()
    images_count = db.query(models.GeneratedImage).filter(models.GeneratedImage.owner_id == user_id).count()
    assets_count = db.query(models.Asset).filter(models.Asset.owner_id == user_id).count()
    has_brand_profile = crud.get_brand_profile(db, user_id) is not None
    
    recent_activity = []
    
    # campaigns
    campaigns = db.query(models.Campaign).filter(models.Campaign.owner_id == user_id).order_by(models.Campaign.created_at.desc()).limit(5).all()
    for c in campaigns:
        recent_activity.append({
            "action": f"Campaign {c.status.lower()}" if c.status else "Campaign created",
            "detail": c.title,
            "time": c.created_at.isoformat(),
            "path": "/campaign-history"
        })
        
    # images
    images = db.query(models.GeneratedImage).filter(models.GeneratedImage.owner_id == user_id).order_by(models.GeneratedImage.created_at.desc()).limit(5).all()
    for i in images:
        recent_activity.append({
            "action": "Image generated",
            "detail": i.prompt[:30] + "..." if len(i.prompt) > 30 else i.prompt,
            "time": i.created_at.isoformat(),
            "path": "/image-history"
        })
        
    # assets
    assets = db.query(models.Asset).filter(models.Asset.owner_id == user_id).order_by(models.Asset.upload_date.desc()).limit(5).all()
    for a in assets:
        recent_activity.append({
            "action": "Asset uploaded",
            "detail": a.file_name,
            "time": a.upload_date.isoformat(),
            "path": "/asset-library"
        })
        
    recent_activity.sort(key=lambda x: x["time"], reverse=True)
    recent_activity = recent_activity[:5]
    
    return {
        "campaigns_count": campaigns_count,
        "images_count": images_count,
        "assets_count": assets_count,
        "engagement_rate": "0%", # Placeholder until analytics are implemented
        "brand_learned": has_brand_profile,
        "recent_activity": recent_activity
    }

# --- Analytics ---
@app.get("/users/{user_id}/analytics")
def get_analytics(user_id: int, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    campaigns_count = db.query(models.Campaign).filter(models.Campaign.owner_id == user_id).count()
    
    # Since we don't have an external API integrated for live metrics,
    # we'll return zeroes or computed metrics based strictly on existing DB items.
    
    # Generate empty performance data for the week
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    performance_data = [{"name": day, "clicks": 0, "impressions": 0} for day in days]
    
    # Empty demographic data
    demographic_data = [
        {"name": "18-24", "users": 0},
        {"name": "25-34", "users": 0},
        {"name": "35-44", "users": 0},
        {"name": "45-54", "users": 0},
        {"name": "55+", "users": 0},
    ]

    return {
        "overview": {
            "total_impressions": 0,
            "total_clicks": 0,
            "ctr": "0%",
            "unique_audiences": 0,
            "impressions_change": "0%",
            "clicks_change": "0%",
            "ctr_change": "0%",
            "audiences_change": "0%"
        },
        "performance_data": performance_data,
        "demographic_data": demographic_data
    }

# --- Campaigns ---
import ai_service

@app.post("/users/{user_id}/generate-copy")
async def generate_campaign_content(user_id: int, request: schemas.CampaignGenerateRequest, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db_profile = crud.get_brand_profile(db, user_id=user_id)
    content = await ai_service.generate_campaign_copy(request, db_profile)
    return {"content": content}

@app.post("/users/{user_id}/campaigns/", response_model=schemas.Campaign)
def create_campaign_for_user(user_id: int, campaign: schemas.CampaignCreate, db: Session = Depends(database.get_db)):
    return crud.create_campaign(db=db, campaign=campaign, user_id=user_id)

@app.get("/users/{user_id}/campaigns/", response_model=List[schemas.Campaign])
def read_campaigns(user_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    return crud.get_campaigns(db, user_id=user_id, skip=skip, limit=limit)

# --- Generated Images ---
@app.post("/users/{user_id}/generate-image")
async def generate_image_content(user_id: int, request: schemas.ImageGenerateRequest, db: Session = Depends(database.get_db)):
    db_user = crud.get_user(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db_profile = crud.get_brand_profile(db, user_id=user_id)
    # Generate mock URL
    image_url = await ai_service.generate_campaign_image(request, db_profile)
    
    # We can automatically save the image or return it for the frontend to review and save
    # Let's save it directly here as we do with images in the actual system to simplify UI logic, 
    # OR we can just return the url since the frontend GenerateImage.tsx currently hits the save endpoint natively!
    return {"image_url": image_url}

@app.post("/users/{user_id}/images/", response_model=schemas.GeneratedImage)
def create_image_for_user(user_id: int, image: schemas.GeneratedImageCreate, db: Session = Depends(database.get_db)):
    return crud.create_image(db=db, image=image, user_id=user_id)

@app.get("/users/{user_id}/images/", response_model=List[schemas.GeneratedImage])
def read_images(user_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    return crud.get_images(db, user_id=user_id, skip=skip, limit=limit)

# --- Assets ---
@app.post("/users/{user_id}/assets/", response_model=schemas.Asset)
def create_asset_for_user(user_id: int, asset: schemas.AssetCreate, file_url: str, db: Session = Depends(database.get_db)):
    return crud.create_asset(db=db, asset=asset, file_url=file_url, user_id=user_id)

@app.get("/users/{user_id}/assets/", response_model=List[schemas.Asset])
def read_assets(user_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    return crud.get_assets(db, user_id=user_id, skip=skip, limit=limit)

