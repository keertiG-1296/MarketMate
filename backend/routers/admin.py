from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import User, Request, VendorResponse, AdminLog, RequestStatus, UserRole, ChatRoom, Message
from schemas import AdminLogResponse, AnalyticsResponse, ChatRoomResponse, MessageResponse
from auth import get_current_admin
from typing import List

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/dashboard", response_model=AnalyticsResponse)
async def get_admin_dashboard(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    # Get analytics data
    total_requests = db.query(Request).count()
    pending_requests = db.query(Request).filter(Request.status == RequestStatus.PENDING).count()
    accepted_requests = db.query(Request).filter(Request.status == RequestStatus.ACCEPTED).count()
    rejected_requests = db.query(Request).filter(Request.status == RequestStatus.REJECTED).count()
    
    total_vendors = db.query(User).filter(User.role == UserRole.VENDOR).count()
    total_customers = db.query(User).filter(User.role == UserRole.CUSTOMER).count()
    
    # Get recent activity (last 50 logs)
    recent_activity = db.query(AdminLog).order_by(AdminLog.timestamp.desc()).limit(50).all()
    
    return AnalyticsResponse(
        total_requests=total_requests,
        pending_requests=pending_requests,
        accepted_requests=accepted_requests,
        rejected_requests=rejected_requests,
        total_vendors=total_vendors,
        total_customers=total_customers,
        recent_activity=[AdminLogResponse.from_orm(log) for log in recent_activity]
    )

@router.get("/logs", response_model=List[AdminLogResponse])
async def get_admin_logs(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
    limit: int = 100,
    offset: int = 0
):
    """Get admin logs with pagination"""
    logs = db.query(AdminLog).order_by(AdminLog.timestamp.desc()).offset(offset).limit(limit).all()
    return [AdminLogResponse.from_orm(log) for log in logs]

@router.get("/requests", response_model=List[dict])
async def get_all_requests(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get all requests with customer and vendor information"""
    requests = db.query(Request).all()
    result = []
    
    for request in requests:
        customer = db.query(User).filter(User.id == request.customer_id).first()
        vendor_responses = db.query(VendorResponse).filter(VendorResponse.request_id == request.id).all()
        
        request_data = {
            "id": request.id,
            "device_type": request.device_type,
            "description": request.description,
            "location": request.location,
            "status": request.status,
            "created_at": request.created_at,
            "customer": {
                "id": customer.id,
                "name": customer.name,
                "email": customer.email
            },
            "vendor_responses": [
                {
                    "id": response.id,
                    "vendor_id": response.vendor_id,
                    "status": response.status,
                    "price": response.price,
                    "customer_decision": response.customer_decision,
                    "created_at": response.created_at
                }
                for response in vendor_responses
            ]
        }
        result.append(request_data)
    
    return result

@router.get("/users", response_model=List[dict])
async def get_all_users(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get all users with their statistics"""
    users = db.query(User).all()
    result = []
    
    for user in users:
        if user.role == UserRole.CUSTOMER:
            request_count = db.query(Request).filter(Request.customer_id == user.id).count()
            user_data = {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "location": user.location,
                "request_count": request_count
            }
        elif user.role == UserRole.VENDOR:
            response_count = db.query(VendorResponse).filter(VendorResponse.vendor_id == user.id).count()
            accepted_count = db.query(VendorResponse).filter(
                VendorResponse.vendor_id == user.id,
                VendorResponse.customer_decision == "accepted"
            ).count()
            user_data = {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "location": user.location,
                "services": user.services,
                "response_count": response_count,
                "accepted_count": accepted_count
            }
        else:
            user_data = {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role
            }
        
        result.append(user_data)
    
    return result 

@router.get("/chat-rooms", response_model=List[ChatRoomResponse])
async def get_all_chat_rooms(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get all chat rooms in the system (admin only)"""
    chat_rooms = db.query(ChatRoom).all()
    result = []
    for chat_room in chat_rooms:
        last_message = db.query(Message).filter(Message.chat_room_id == chat_room.id).order_by(Message.created_at.desc()).first()
        result.append(ChatRoomResponse(
            id=chat_room.id,
            request_id=chat_room.request_id,
            customer_id=chat_room.customer_id,
            vendor_id=chat_room.vendor_id,
            status=chat_room.status,
            created_at=chat_room.created_at,
            customer=db.query(User).filter(User.id == chat_room.customer_id).first(),
            vendor=db.query(User).filter(User.id == chat_room.vendor_id).first(),
            last_message=last_message,
            unread_count=0
        ))
    return result

@router.get("/chat-rooms/{chat_room_id}/messages", response_model=List[MessageResponse])
async def get_all_chat_room_messages(
    chat_room_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get all messages in a chat room (admin only)"""
    messages = db.query(Message).filter(Message.chat_room_id == chat_room_id).order_by(Message.created_at.asc()).all()
    return messages 