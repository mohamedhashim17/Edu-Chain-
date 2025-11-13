from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
import hashlib
import secrets

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET', 'educhain-secret-key-2024')
ALGORITHM = "HS256"

# Currency conversion rates (simplified - in production use a real API)
CURRENCY_RATES = {
    "USD": 1.0,
    "EUR": 0.92,
    "GBP": 0.79,
    "INR": 83.12,
    "CAD": 1.36,
    "AUD": 1.52,
    "JPY": 149.50,
    "CNY": 7.24
}

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: timedelta = timedelta(days=7)):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def generate_blockchain_hash(data: str) -> str:
    """Simulate blockchain transaction hash"""
    random_salt = secrets.token_hex(16)
    return hashlib.sha256(f"{data}{random_salt}".encode()).hexdigest()

def convert_currency(amount: float, from_currency: str, to_currency: str) -> float:
    """Convert amount from one currency to another"""
    if from_currency == to_currency:
        return amount
    # Convert to USD first, then to target currency
    usd_amount = amount / CURRENCY_RATES.get(from_currency, 1.0)
    return usd_amount * CURRENCY_RATES.get(to_currency, 1.0)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Models
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str  # "student" or "donor"
    country: str = "US"
    currency: str = "USD"
    profile_image: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    role: str
    country: str = "US"
    currency: str = "USD"
    profile_image: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class FundingRequestCreate(BaseModel):
    title: str
    description: str
    amount_needed: float
    category: str  # "exam_fees", "transport", "internet", "books", "other"
    currency: str = "USD"

class FundingRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_id: str
    student_name: str
    student_country: str = "US"
    title: str
    description: str
    amount_needed: float
    amount_raised: float = 0.0
    currency: str = "USD"
    category: str
    status: str = "active"  # "active", "completed", "closed"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    blockchain_hash: Optional[str] = None

class DonationCreate(BaseModel):
    request_id: str
    amount: float
    currency: str = "USD"
    payment_method: str  # "upi", "card", "netbanking"

class Donation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    donor_id: str
    donor_name: str
    donor_country: str = "US"
    request_id: str
    student_id: str
    amount: float
    currency: str = "USD"
    amount_usd: float  # Normalized to USD for comparison
    payment_method: str
    transaction_hash: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: str = "completed"

class BlockchainRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    transaction_hash: str
    from_wallet: str
    to_wallet: str
    amount: float
    currency: str = "USD"
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    verified: bool = True

# Auth Routes
@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        name=user_data.name,
        email=user_data.email,
        role=user_data.role,
        country=user_data.country,
        currency=user_data.currency,
        profile_image=user_data.profile_image
    )
    
    user_dict = user.model_dump()
    user_dict['password_hash'] = hash_password(user_data.password)
    
    await db.users.insert_one(user_dict)
    
    # Create token
    token = create_access_token({"sub": user.id, "role": user.role})
    
    return {
        "token": token,
        "user": user.model_dump()
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    # Find user
    user = await db.users.find_one({"email": credentials.email, "role": credentials.role}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify password
    if not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create token
    token = create_access_token({"sub": user['id'], "role": user['role']})
    
    # Remove password hash from response
    user.pop('password_hash', None)
    
    return {
        "token": token,
        "user": user
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

# Funding Request Routes
@api_router.post("/requests", response_model=FundingRequest)
async def create_request(request_data: FundingRequestCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'student':
        raise HTTPException(status_code=403, detail="Only students can create funding requests")
    
    # Generate blockchain hash for request
    blockchain_hash = generate_blockchain_hash(f"{current_user['id']}{request_data.title}{datetime.now(timezone.utc).isoformat()}")
    
    request = FundingRequest(
        student_id=current_user['id'],
        student_name=current_user['name'],
        student_country=current_user.get('country', 'US'),
        title=request_data.title,
        description=request_data.description,
        amount_needed=request_data.amount_needed,
        currency=request_data.currency,
        category=request_data.category,
        blockchain_hash=blockchain_hash
    )
    
    await db.funding_requests.insert_one(request.model_dump())
    return request

@api_router.get("/requests", response_model=List[FundingRequest])
async def get_requests(status: Optional[str] = None, student_id: Optional[str] = None):
    query = {}
    if status:
        query['status'] = status
    if student_id:
        query['student_id'] = student_id
    
    requests = await db.funding_requests.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return requests

@api_router.get("/requests/{request_id}", response_model=FundingRequest)
async def get_request(request_id: str):
    request = await db.funding_requests.find_one({"id": request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    return request

# Donation Routes
@api_router.post("/donations", response_model=Donation)
async def create_donation(donation_data: DonationCreate, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'donor':
        raise HTTPException(status_code=403, detail="Only donors can make donations")
    
    # Get funding request
    request = await db.funding_requests.find_one({"id": donation_data.request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Funding request not found")
    
    if request['status'] != 'active':
        raise HTTPException(status_code=400, detail="This request is no longer accepting donations")
    
    # Convert donation amount to request currency for comparison
    converted_amount = convert_currency(donation_data.amount, donation_data.currency, request['currency'])
    amount_usd = convert_currency(donation_data.amount, donation_data.currency, 'USD')
    
    # Generate blockchain transaction hash
    transaction_hash = generate_blockchain_hash(
        f"{current_user['id']}{donation_data.request_id}{donation_data.amount}{datetime.now(timezone.utc).isoformat()}"
    )
    
    # Create donation
    donation = Donation(
        donor_id=current_user['id'],
        donor_name=current_user['name'],
        donor_country=current_user.get('country', 'US'),
        request_id=donation_data.request_id,
        student_id=request['student_id'],
        amount=donation_data.amount,
        currency=donation_data.currency,
        amount_usd=amount_usd,
        payment_method=donation_data.payment_method,
        transaction_hash=transaction_hash
    )
    
    await db.donations.insert_one(donation.model_dump())
    
    # Update request amount_raised (in request's currency)
    new_amount = request['amount_raised'] + converted_amount
    update_data = {"amount_raised": new_amount}
    
    # Mark as completed if goal reached
    if new_amount >= request['amount_needed']:
        update_data['status'] = 'completed'
    
    await db.funding_requests.update_one(
        {"id": donation_data.request_id},
        {"$set": update_data}
    )
    
    # Create blockchain record
    blockchain_record = BlockchainRecord(
        transaction_hash=transaction_hash,
        from_wallet=f"donor_{current_user['id'][:8]}",
        to_wallet=f"student_{request['student_id'][:8]}",
        amount=donation_data.amount,
        currency=donation_data.currency
    )
    
    await db.blockchain_records.insert_one(blockchain_record.model_dump())
    
    return donation

@api_router.get("/donations", response_model=List[Donation])
async def get_donations(donor_id: Optional[str] = None, request_id: Optional[str] = None, student_id: Optional[str] = None):
    query = {}
    if donor_id:
        query['donor_id'] = donor_id
    if request_id:
        query['request_id'] = request_id
    if student_id:
        query['student_id'] = student_id
    
    donations = await db.donations.find(query, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    return donations

# Blockchain Routes
@api_router.get("/blockchain/{transaction_hash}", response_model=BlockchainRecord)
async def get_blockchain_record(transaction_hash: str):
    record = await db.blockchain_records.find_one({"transaction_hash": transaction_hash}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return record

@api_router.get("/blockchain", response_model=List[BlockchainRecord])
async def get_blockchain_records():
    records = await db.blockchain_records.find({}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    return records

# Currency Routes
@api_router.get("/currencies")
async def get_currencies():
    return {
        "currencies": list(CURRENCY_RATES.keys()),
        "rates": CURRENCY_RATES
    }

@api_router.get("/convert")
async def convert_currency_endpoint(amount: float, from_currency: str, to_currency: str):
    converted = convert_currency(amount, from_currency, to_currency)
    return {
        "original_amount": amount,
        "from_currency": from_currency,
        "converted_amount": round(converted, 2),
        "to_currency": to_currency
    }

# Stats Routes
@api_router.get("/stats")
async def get_stats():
    total_students = await db.users.count_documents({"role": "student"})
    total_donors = await db.users.count_documents({"role": "donor"})
    total_requests = await db.funding_requests.count_documents({})
    active_requests = await db.funding_requests.count_documents({"status": "active"})
    
    # Calculate total donations in USD
    donations = await db.donations.find({}, {"_id": 0}).to_list(10000)
    total_donated = sum(d.get('amount_usd', d['amount']) for d in donations)
    
    return {
        "total_students": total_students,
        "total_donors": total_donors,
        "total_requests": total_requests,
        "active_requests": active_requests,
        "total_donated": total_donated,
        "total_donations": len(donations)
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
