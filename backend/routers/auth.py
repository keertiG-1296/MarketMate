from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, UserRole
from schemas import CustomerSignUp, VendorSignUp, UserLogin, Token, UserResponse
from auth import get_password_hash, verify_password, create_access_token, get_current_user
from utils import log_admin_action

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return UserResponse.from_orm(current_user)

@router.post("/customer/signup", response_model=Token)
async def customer_signup(customer_data: CustomerSignUp, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == customer_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new customer
    hashed_password = get_password_hash(customer_data.password)
    customer = User(
        name=customer_data.name,
        email=customer_data.email,
        password=hashed_password,
        role=UserRole.CUSTOMER,
        location=customer_data.location,
        pincode=customer_data.pincode,
        phone=customer_data.phone
    )
    
    try:
        db.add(customer)
        db.commit()
        db.refresh(customer)
        
        # Log admin action
        log_admin_action(db, "customer_signup", customer.id, f"New customer: {customer.name}")
        
        # Create access token
        access_token = create_access_token(data={"sub": str(customer.id)})
        
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse.from_orm(customer)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create customer account: {str(e)}"
        )

@router.post("/vendor/signup", response_model=Token)
async def vendor_signup(vendor_data: VendorSignUp, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == vendor_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new vendor
    hashed_password = get_password_hash(vendor_data.password)
    vendor = User(
        name=vendor_data.name,
        email=vendor_data.email,
        password=hashed_password,
        role=UserRole.VENDOR,
        location=vendor_data.location,
        services=','.join(vendor_data.services),
        pincode=vendor_data.pincode,
        phone=vendor_data.phone,
        shop_name=vendor_data.shop_name
    )
    
    try:
        db.add(vendor)
        db.commit()
        db.refresh(vendor)
        
        # Log admin action
        log_admin_action(db, "vendor_signup", vendor.id, f"New vendor: {vendor.name}")
        
        # Create access token
        access_token = create_access_token(data={"sub": str(vendor.id)})
        
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse.from_orm(vendor)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create vendor account: {str(e)}"
        )

@router.post("/admin/signup", response_model=Token)
async def admin_signup(admin_data: CustomerSignUp, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == admin_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    # Create new admin
    hashed_password = get_password_hash(admin_data.password)
    admin = User(
        name=admin_data.name,
        email=admin_data.email,
        password=hashed_password,
        role=UserRole.ADMIN,
        location=admin_data.location,
        pincode=admin_data.pincode,
        phone=admin_data.phone
    )
    try:
        db.add(admin)
        db.commit()
        db.refresh(admin)
        # Log admin action
        log_admin_action(db, "admin_signup", admin.id, f"New admin: {admin.name}")
        # Create access token
        access_token = create_access_token(data={"sub": str(admin.id)})
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse.from_orm(admin)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create admin account: {str(e)}"
        )

@router.post("/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    # Find user by email
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Verify password
    if not verify_password(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Log admin action
    log_admin_action(db, "user_login", user.id, f"User login: {user.name}")
    
    # Create access token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.from_orm(user)
    ) 