from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import UserRole, RequestStatus, ResponseStatus, ChatRoomStatus

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    location: Optional[str] = None

class CustomerSignUp(UserBase):
    password: str
    pincode: str
    phone: str

class VendorSignUp(UserBase):
    password: str
    services: List[str]  # List of service codes
    pincode: str
    phone: str
    shop_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    location: Optional[str] = None
    services: Optional[str] = None
    pincode: Optional[str] = None
    phone: Optional[str] = None
    shop_name: Optional[str] = None

    class Config:
        from_attributes = True

# Request Schemas
class RequestCreate(BaseModel):
    service_code: str  # Service code from dropdown
    description: str
    pincode: str
    location: Optional[str] = None
    photo_url: Optional[str] = None

class RequestResponse(BaseModel):
    id: int
    service_code: str
    description: str
    pincode: str
    location: Optional[str] = None
    photo_url: Optional[str] = None
    status: RequestStatus
    created_at: datetime
    customer: UserResponse
    vendor_responses: List['VendorResponseResponse'] = []

    class Config:
        from_attributes = True

# Vendor Response Schemas
class VendorResponseCreate(BaseModel):
    request_id: int
    status: ResponseStatus
    price: Optional[float] = None

class VendorResponseResponse(BaseModel):
    id: int
    status: ResponseStatus
    price: Optional[float] = None
    customer_decision: Optional[ResponseStatus] = None
    created_at: datetime
    vendor: UserResponse

    class Config:
        from_attributes = True

# Customer Decision Schema
class CustomerDecision(BaseModel):
    response_id: int
    decision: ResponseStatus

# Chat Schemas
class ChatRoomResponse(BaseModel):
    id: int
    request_id: int
    customer_id: int
    vendor_id: int
    status: ChatRoomStatus
    created_at: datetime
    customer: UserResponse
    vendor: UserResponse
    last_message: Optional['MessageResponse'] = None
    unread_count: int = 0

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    chat_room_id: int
    content: str
    is_quote_highlight: bool = False

class MessageResponse(BaseModel):
    id: int
    chat_room_id: int
    sender_id: int
    content: str
    is_quote_highlight: bool
    created_at: datetime
    read_at: Optional[datetime] = None
    sender: UserResponse

    class Config:
        from_attributes = True

class ChatRoomCreate(BaseModel):
    request_id: int
    vendor_id: int

# WebSocket Message Schemas
class WebSocketMessage(BaseModel):
    type: str  # "message", "join", "leave"
    chat_room_id: int
    content: Optional[str] = None
    is_quote_highlight: bool = False

class WebSocketResponse(BaseModel):
    type: str
    message: Optional[MessageResponse] = None
    chat_room_id: int
    sender_id: int

# Admin Log Schema
class AdminLogResponse(BaseModel):
    id: int
    action: str
    user_id: Optional[int] = None
    timestamp: datetime
    details: Optional[str] = None
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# Token Schema
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Analytics Schema
class AnalyticsResponse(BaseModel):
    total_requests: int
    pending_requests: int
    accepted_requests: int
    rejected_requests: int
    total_vendors: int
    total_customers: int
    recent_activity: List[AdminLogResponse]

# Notification Schemas
class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    related_request_id: Optional[int] = None
    related_vendor_response_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True 