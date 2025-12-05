from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class UserRole(str, enum.Enum):
    CUSTOMER = "customer"
    VENDOR = "vendor"
    ADMIN = "admin"

class RequestStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    COMPLETED = "completed"

class ResponseStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"

class ChatRoomStatus(str, enum.Enum):
    ACTIVE = "active"
    DISABLED = "disabled"
    ARCHIVED = "archived"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    location = Column(String(200), nullable=True)
    services = Column(Text, nullable=True)  # For vendors, comma-separated service codes
    pincode = Column(String(10), nullable=True)  # For both customers and vendors
    phone = Column(String(20), nullable=True)    # For both customers and vendors
    shop_name = Column(String(200), nullable=True)  # For vendors only
    
    # Relationships
    requests = relationship("Request", back_populates="customer")
    vendor_responses = relationship("VendorResponse", back_populates="vendor")
    admin_logs = relationship("AdminLog", back_populates="user")
    # Chat relationships
    customer_chats = relationship("ChatRoom", foreign_keys="ChatRoom.customer_id", back_populates="customer")
    vendor_chats = relationship("ChatRoom", foreign_keys="ChatRoom.vendor_id", back_populates="vendor")
    messages = relationship("Message", back_populates="sender")
    notifications = relationship("Notification", back_populates="user")

class Request(Base):
    __tablename__ = "requests"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    service_code = Column(String(10), nullable=False)  # Service code from dropdown
    description = Column(Text, nullable=False)
    pincode = Column(String(10), nullable=False)       # Pincode for matching
    location = Column(String(200), nullable=True)
    photo_url = Column(String(500), nullable=True)  # URL to the uploaded photo
    status = Column(Enum(RequestStatus), default=RequestStatus.PENDING)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    customer = relationship("User", back_populates="requests")
    vendor_responses = relationship("VendorResponse", back_populates="request")
    chat_rooms = relationship("ChatRoom", back_populates="request")

class VendorResponse(Base):
    __tablename__ = "vendor_responses"
    
    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(Enum(ResponseStatus), default=ResponseStatus.PENDING)
    price = Column(Float, nullable=True)
    customer_decision = Column(Enum(ResponseStatus), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    request = relationship("Request", back_populates="vendor_responses")
    vendor = relationship("User", back_populates="vendor_responses")

class ChatRoom(Base):
    __tablename__ = "chat_rooms"
    
    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id"), nullable=False)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(Enum(ChatRoomStatus), default=ChatRoomStatus.ACTIVE)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    request = relationship("Request", back_populates="chat_rooms")
    customer = relationship("User", foreign_keys=[customer_id], back_populates="customer_chats")
    vendor = relationship("User", foreign_keys=[vendor_id], back_populates="vendor_chats")
    messages = relationship("Message", back_populates="chat_room")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    chat_room_id = Column(Integer, ForeignKey("chat_rooms.id"), nullable=False)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    is_quote_highlight = Column(Boolean, default=False)  # For price-related messages
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    read_at = Column(DateTime(timezone=True), nullable=True)  # When the message was read
    
    # Relationships
    chat_room = relationship("ChatRoom", back_populates="messages")
    sender = relationship("User", back_populates="messages")

class AdminLog(Base):
    __tablename__ = "admin_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(100), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    details = Column(Text, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="admin_logs")

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), nullable=False)  # "vendor_response", "customer_decision", etc.
    is_read = Column(Boolean, default=False)
    related_request_id = Column(Integer, ForeignKey("requests.id"), nullable=True)
    related_vendor_response_id = Column(Integer, ForeignKey("vendor_responses.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="notifications")
    related_request = relationship("Request")
    related_vendor_response = relationship("VendorResponse") 