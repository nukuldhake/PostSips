import google.generativeai as genai
import os
import asyncio
import schemas
import models
from dotenv import load_dotenv

# Load API key from .env file
load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Initialize the model 
model = genai.GenerativeModel('gemini-2.5-flash')

async def generate_campaign_copy(request: schemas.CampaignGenerateRequest, user_profile: models.BrandProfile = None) -> str:
    # 1. Gather all the contextual data
    brand_name = user_profile.brand_name if user_profile and user_profile.brand_name else "a local Café"
    industry = user_profile.industry if user_profile and user_profile.industry else "food and beverage"
    target = user_profile.target_audience if user_profile and user_profile.target_audience else "general public"
    profile_tone = user_profile.brand_tone if user_profile and user_profile.brand_tone else "warm and inviting"

    # 2. Construct a powerful prompt for the AI
    prompt = f"""
    You are an expert social media manager for a {industry} called "{brand_name}".
    Write a {request.platform} marketing campaign. 
    
    Campaign Details:
    - Campaign Title: {request.title}
    - Type of Content: {request.type}
    - Requested Tone: {request.tone}
    - Target Audience: {target}
    - Overall Café Brand Tone: {profile_tone}
    """
    
    if request.key_message:
        prompt += f"\n- Key Message to Include: {request.key_message}"

    prompt += "\n\nPlease write only the exact text for the post, including relevant emojis. Keep it engaging, professional, and optimized for the specified platform."

    # 3. Call the AI!
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"AI Generation Error: {e}")
        return "Sorry, we couldn't generate the campaign at this time. Please try again."

async def generate_campaign_image(request: schemas.ImageGenerateRequest, user_profile: models.BrandProfile = None) -> str:
    # Simulated AI Image Generation
    # Since we are not using a real API right now according to your request, 
    # we simulate the delay and return a dynamic Picsum URL based on the prompt.
    await asyncio.sleep(2)
    
    # Use prompt and brand name for a deterministic random seed
    brand_name = user_profile.brand_name.replace(' ', '') if user_profile and user_profile.brand_name else "cafe"
    seed = f"{brand_name}-{request.prompt.replace(' ', '')}-{request.style}"
    
    # Simple resolution parsing, default to 1080x1080
    w, h = 1080, 1080
    if request.resolution == "16:9":
        w, h = 1920, 1080
    elif request.resolution == "9:16":
        w, h = 1080, 1920
    elif request.resolution == "4:3":
        w, h = 1440, 1080
        
    return f"https://picsum.photos/seed/{seed}/{w}/{h}"
