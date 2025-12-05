from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Dict
import json
from datetime import datetime

from database import get_db
from models import User, Request, VendorResponse, ChatRoom, Message, ChatRoomStatus, ResponseStatus
from schemas import (
    ChatRoomResponse, MessageCreate, MessageResponse, ChatRoomCreate,
    WebSocketMessage, WebSocketResponse
)
from auth import get_current_user

router = APIRouter(prefix="/chat", tags=["chat"])

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}  # chat_room_id -> list of connections

    async def connect(self, websocket: WebSocket, chat_room_id: int):
        await websocket.accept()
        if chat_room_id not in self.active_connections:
            self.active_connections[chat_room_id] = []
        self.active_connections[chat_room_id].append(websocket)

    def disconnect(self, websocket: WebSocket, chat_room_id: int):
        if chat_room_id in self.active_connections:
            self.active_connections[chat_room_id].remove(websocket)
            if not self.active_connections[chat_room_id]:
                del self.active_connections[chat_room_id]

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast_to_chat_room(self, message: str, chat_room_id: int):
        if chat_room_id in self.active_connections:
            for connection in self.active_connections[chat_room_id]:
                try:
                    await connection.send_text(message)
                except:
                    # Remove broken connections
                    self.active_connections[chat_room_id].remove(connection)

manager = ConnectionManager()

@router.post("/rooms", response_model=ChatRoomResponse)
async def create_chat_room(
    chat_data: ChatRoomCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new chat room between customer and vendor"""
    
    # Verify the request exists and user has access
    request = db.query(Request).filter(Request.id == chat_data.request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    # Check if user is the customer of this request
    if current_user.id != request.customer_id:
        raise HTTPException(status_code=403, detail="Only the customer can create chat rooms")
    
    # Verify vendor has responded to this request
    vendor_response = db.query(VendorResponse).filter(
        and_(
            VendorResponse.request_id == chat_data.request_id,
            VendorResponse.vendor_id == chat_data.vendor_id
        )
    ).first()
    
    if not vendor_response:
        raise HTTPException(status_code=404, detail="Vendor has not responded to this request")
    
    # Check if chat room already exists
    existing_chat = db.query(ChatRoom).filter(
        and_(
            ChatRoom.request_id == chat_data.request_id,
            ChatRoom.vendor_id == chat_data.vendor_id
        )
    ).first()
    
    if existing_chat:
        raise HTTPException(status_code=400, detail="Chat room already exists")
    
    # Create new chat room
    chat_room = ChatRoom(
        request_id=chat_data.request_id,
        customer_id=current_user.id,
        vendor_id=chat_data.vendor_id,
        status=ChatRoomStatus.ACTIVE
    )
    
    db.add(chat_room)
    db.commit()
    db.refresh(chat_room)
    
    # Get vendor details
    vendor = db.query(User).filter(User.id == chat_data.vendor_id).first()
    
    return ChatRoomResponse(
        id=chat_room.id,
        request_id=chat_room.request_id,
        customer_id=chat_room.customer_id,
        vendor_id=chat_room.vendor_id,
        status=chat_room.status,
        created_at=chat_room.created_at,
        customer=current_user,
        vendor=vendor,
        last_message=None,
        unread_count=0
    )

@router.get("/rooms", response_model=List[ChatRoomResponse])
async def get_user_chat_rooms(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all chat rooms for the current user"""
    
    # Get chat rooms where user is either customer or vendor
    chat_rooms = db.query(ChatRoom).filter(
        or_(
            ChatRoom.customer_id == current_user.id,
            ChatRoom.vendor_id == current_user.id
        )
    ).all()
    
    result = []
    for chat_room in chat_rooms:
        # Get the other participant
        if chat_room.customer_id == current_user.id:
            other_user = db.query(User).filter(User.id == chat_room.vendor_id).first()
        else:
            other_user = db.query(User).filter(User.id == chat_room.customer_id).first()
        
        # Get last message
        last_message = db.query(Message).filter(
            Message.chat_room_id == chat_room.id
        ).order_by(Message.created_at.desc()).first()
        
        # Get unread count (messages not sent by current user and not read)
        unread_count = db.query(Message).filter(
            and_(
                Message.chat_room_id == chat_room.id,
                Message.sender_id != current_user.id,
                Message.read_at.is_(None)
            )
        ).count()
        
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
            unread_count=unread_count
        ))
    
    return result

@router.get("/rooms/{chat_room_id}/messages", response_model=List[MessageResponse])
async def get_chat_messages(
    chat_room_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all messages in a chat room and mark them as read"""
    
    # Verify user has access to this chat room
    chat_room = db.query(ChatRoom).filter(
        and_(
            ChatRoom.id == chat_room_id,
            or_(
                ChatRoom.customer_id == current_user.id,
                ChatRoom.vendor_id == current_user.id
            )
        )
    ).first()
    
    if not chat_room:
        raise HTTPException(status_code=404, detail="Chat room not found")
    
    # Get messages
    messages = db.query(Message).filter(
        Message.chat_room_id == chat_room_id
    ).order_by(Message.created_at.asc()).all()
    
    # Mark messages as read (update read_at for messages not sent by current user)
    messages_to_mark_read = db.query(Message).filter(
        and_(
            Message.chat_room_id == chat_room_id,
            Message.sender_id != current_user.id,
            Message.read_at.is_(None)
        )
    ).all()
    
    for message in messages_to_mark_read:
        message.read_at = datetime.utcnow()
    
    db.commit()
    
    return messages

@router.post("/rooms/{chat_room_id}/messages", response_model=MessageResponse)
async def send_message(
    chat_room_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message in a chat room"""
    
    # Verify user has access to this chat room
    chat_room = db.query(ChatRoom).filter(
        and_(
            ChatRoom.id == chat_room_id,
            or_(
                ChatRoom.customer_id == current_user.id,
                ChatRoom.vendor_id == current_user.id
            )
        )
    ).first()
    
    if not chat_room:
        raise HTTPException(status_code=404, detail="Chat room not found")
    
    if chat_room.status != ChatRoomStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="Chat room is not active")
    
    # Create message
    message = Message(
        chat_room_id=chat_room_id,
        sender_id=current_user.id,
        content=message_data.content,
        is_quote_highlight=message_data.is_quote_highlight
    )
    
    db.add(message)
    db.commit()
    db.refresh(message)
    
    # Broadcast to WebSocket connections
    await manager.broadcast_to_chat_room(
        json.dumps({
            "type": "message",
            "message": {
                "id": message.id,
                "chat_room_id": message.chat_room_id,
                "sender_id": message.sender_id,
                "content": message.content,
                "is_quote_highlight": message.is_quote_highlight,
                "created_at": message.created_at.isoformat(),
                "sender": {
                    "id": current_user.id,
                    "name": current_user.name,
                    "email": current_user.email,
                    "role": current_user.role.value
                }
            },
            "chat_room_id": chat_room_id,
            "sender_id": current_user.id
        }),
        chat_room_id
    )
    
    return message

@router.websocket("/ws/{chat_room_id}")
async def websocket_endpoint(websocket: WebSocket, chat_room_id: int, token: str):
    """WebSocket endpoint for real-time chat"""
    
    # Validate token and get user
    try:
        # This is a simplified token validation - in production, use proper JWT validation
        db = next(get_db())
        # You would typically decode the JWT token here
        # For now, we'll assume the token contains user_id
        user_id = int(token)  # Simplified - replace with proper JWT decoding
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
        
        # Verify user has access to this chat room
        chat_room = db.query(ChatRoom).filter(
            and_(
                ChatRoom.id == chat_room_id,
                or_(
                    ChatRoom.customer_id == user.id,
                    ChatRoom.vendor_id == user.id
                )
            )
        ).first()
        
        if not chat_room:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
        
    except Exception as e:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    await manager.connect(websocket, chat_room_id)
    
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Handle different message types
            if message_data["type"] == "message":
                # Create message in database
                message = Message(
                    chat_room_id=chat_room_id,
                    sender_id=user.id,
                    content=message_data["content"],
                    is_quote_highlight=message_data.get("is_quote_highlight", False)
                )
                
                db.add(message)
                db.commit()
                db.refresh(message)
                
                # Broadcast to all connections in this chat room
                await manager.broadcast_to_chat_room(
                    json.dumps({
                        "type": "message",
                        "message": {
                            "id": message.id,
                            "chat_room_id": message.chat_room_id,
                            "sender_id": message.sender_id,
                            "content": message.content,
                            "is_quote_highlight": message.is_quote_highlight,
                            "created_at": message.created_at.isoformat(),
                            "sender": {
                                "id": user.id,
                                "name": user.name,
                                "email": user.email,
                                "role": user.role.value
                            }
                        },
                        "chat_room_id": chat_room_id,
                        "sender_id": user.id
                    }),
                    chat_room_id
                )
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, chat_room_id)

@router.put("/rooms/{chat_room_id}/status")
async def update_chat_room_status(
    chat_room_id: int,
    status: ChatRoomStatus,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update chat room status (e.g., disable when quote is accepted)"""
    
    # Verify user has access to this chat room
    chat_room = db.query(ChatRoom).filter(
        and_(
            ChatRoom.id == chat_room_id,
            or_(
                ChatRoom.customer_id == current_user.id,
                ChatRoom.vendor_id == current_user.id
            )
        )
    ).first()
    
    if not chat_room:
        raise HTTPException(status_code=404, detail="Chat room not found")
    
    # Only customer can disable chat rooms
    if status == ChatRoomStatus.DISABLED and chat_room.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only customer can disable chat rooms")
    
    chat_room.status = status
    db.commit()
    db.refresh(chat_room)
    
    return {"message": "Chat room status updated successfully"} 