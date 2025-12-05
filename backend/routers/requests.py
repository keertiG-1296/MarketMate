from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import User, Request, VendorResponse, RequestStatus, ResponseStatus, ChatRoom, ChatRoomStatus
from schemas import RequestCreate, RequestResponse, VendorResponseCreate, CustomerDecision
from auth import get_current_customer, get_current_vendor
from utils import log_admin_action, match_vendors_to_request, create_notification
from typing import List
import os
import uuid
from datetime import datetime
from models import UserRole
from schemas import UserResponse

router = APIRouter(prefix="/requests", tags=["Requests"])

@router.post("/upload-photo")
async def upload_photo(
    file: UploadFile = File(...),
    current_customer: User = Depends(get_current_customer)
):
    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image files are allowed"
        )
    
    # Create uploads directory if it doesn't exist
    upload_dir = "uploads"
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)
    
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(upload_dir, unique_filename)
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save file"
        )
    
    # Return the file URL
    file_url = f"/uploads/{unique_filename}"
    return {"photo_url": file_url}

@router.post("/create", response_model=RequestResponse)
async def create_request(
    request_data: RequestCreate,
    current_customer: User = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    print(f"Creating request for customer {current_customer.id}")
    print(f"Request data: {request_data}")
    
    try:
        # Create new request
        request = Request(
            customer_id=current_customer.id,
            service_code=request_data.service_code,
            description=request_data.description,
            pincode=request_data.pincode,
            location=request_data.location,
            photo_url=request_data.photo_url
        )
        
        db.add(request)
        db.commit()
        db.refresh(request)
        
        print(f"Request created successfully with ID: {request.id}")
        
        # Find matching vendors based on service code and pincode
        matching_vendors = db.query(User).filter(
            User.role == UserRole.VENDOR,
            User.services.contains(request_data.service_code),
            User.pincode == request_data.pincode
        ).all()
        
        print(f"Found {len(matching_vendors)} matching vendors for service {request_data.service_code} and pincode {request_data.pincode}")
        
        # Log admin action
        log_admin_action(
            db, 
            "request_created", 
            current_customer.id, 
            f"Request created: {request_data.service_code} in {request_data.pincode} - {len(matching_vendors)} matching vendors"
        )
        
        return RequestResponse.from_orm(request)
    except Exception as e:
        print(f"Error creating request: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create request: {str(e)}"
        )

@router.get("/vendor", response_model=List[RequestResponse])
async def get_vendor_requests(
    current_vendor: User = Depends(get_current_vendor),
    db: Session = Depends(get_db)
):
    print(f"Vendor {current_vendor.name} (ID: {current_vendor.id}) checking for requests")
    print(f"Vendor services: {current_vendor.services}")
    print(f"Vendor pincode: {current_vendor.pincode}")
    
    # Get all requests that match this vendor's services and pincode
    all_requests = db.query(Request).filter(Request.status == RequestStatus.PENDING).all()
    print(f"Total pending requests: {len(all_requests)}")
    
    matching_requests = []
    
    for request in all_requests:
        print(f"\nChecking request {request.id}:")
        print(f"  Request service_code: {request.service_code}")
        print(f"  Request pincode: {request.pincode}")
        
        # Check if vendor has already responded to this request
        existing_response = db.query(VendorResponse).filter(
            VendorResponse.request_id == request.id,
            VendorResponse.vendor_id == current_vendor.id
        ).first()
        
        if existing_response:
            print(f"  Vendor already responded to this request")
            continue
        
        # Check if vendor matches this request based on service code and pincode
        vendor_services = current_vendor.services.split(',') if current_vendor.services else []
        vendor_services = [service.strip() for service in vendor_services]
        print(f"  Vendor services list: {vendor_services}")
        
        service_match = request.service_code in vendor_services
        pincode_match = current_vendor.pincode == request.pincode
        
        print(f"  Service match: {service_match}")
        print(f"  Pincode match: {pincode_match}")
        
        if service_match and pincode_match:
            print(f"  ✅ Request {request.id} MATCHES vendor {current_vendor.name}")
            # Get the customer information
            customer = db.query(User).filter(User.id == request.customer_id).first()
            if customer:
                # Create a proper RequestResponse object
                request_response = RequestResponse(
                    id=request.id,
                    service_code=request.service_code,
                    description=request.description,
                    pincode=request.pincode,
                    location=request.location,
                    photo_url=request.photo_url,
                    status=request.status,
                    created_at=request.created_at,
                    customer=UserResponse(
                        id=customer.id,
                        name=customer.name,
                        email=customer.email,
                        role=customer.role,
                        location=customer.location,
                        services=customer.services,
                        pincode=customer.pincode,
                        phone=customer.phone,
                        shop_name=customer.shop_name
                    ),
                    vendor_responses=[]
                )
                matching_requests.append(request_response)
        else:
            print(f"  ❌ Request {request.id} does NOT match vendor {current_vendor.name}")
    
    print(f"\nTotal matching requests for vendor {current_vendor.name}: {len(matching_requests)}")
    
    return matching_requests

@router.post("/respond")
async def vendor_respond(
    response_data: VendorResponseCreate,
    current_vendor: User = Depends(get_current_vendor),
    db: Session = Depends(get_db)
):
    # Check if request exists
    request = db.query(Request).filter(Request.id == response_data.request_id).first()
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Check if vendor has already responded
    existing_response = db.query(VendorResponse).filter(
        VendorResponse.request_id == response_data.request_id,
        VendorResponse.vendor_id == current_vendor.id
    ).first()
    
    if existing_response:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already responded to this request"
        )
    
    # Create vendor response
    vendor_response = VendorResponse(
        request_id=response_data.request_id,
        vendor_id=current_vendor.id,
        status=response_data.status,
        price=response_data.price
    )
    
    db.add(vendor_response)
    db.commit()
    db.refresh(vendor_response)
    
    # Automatically create a chat room when vendor responds
    if response_data.status == ResponseStatus.ACCEPTED:
        # Check if chat room already exists
        existing_chat = db.query(ChatRoom).filter(
            ChatRoom.request_id == response_data.request_id,
            ChatRoom.vendor_id == current_vendor.id
        ).first()
        
        if not existing_chat:
            chat_room = ChatRoom(
                request_id=response_data.request_id,
                customer_id=request.customer_id,
                vendor_id=current_vendor.id,
                status=ChatRoomStatus.ACTIVE
            )
            db.add(chat_room)
            db.commit()
    
    # Create notification for customer
    customer = db.query(User).filter(User.id == request.customer_id).first()
    if customer:
        if response_data.status == ResponseStatus.ACCEPTED:
            notification_title = "Vendor Accepted Your Request"
            notification_message = f"Vendor {current_vendor.name} has accepted your service request and quoted ₹{response_data.price}. You can now accept or reject this offer."
        else:
            notification_title = "Vendor Rejected Your Request"
            notification_message = f"Vendor {current_vendor.name} has rejected your service request."
        
        create_notification(
            db=db,
            user_id=customer.id,
            title=notification_title,
            message=notification_message,
            notification_type="vendor_response",
            related_request_id=request.id,
            related_vendor_response_id=vendor_response.id
        )
    
    # Log admin action
    action = "vendor_accepted" if response_data.status == ResponseStatus.ACCEPTED else "vendor_rejected"
    log_admin_action(
        db,
        action,
        current_vendor.id,
        f"Vendor {current_vendor.name} {response_data.status} request {response_data.request_id}"
    )
    
    return {"message": "Response submitted successfully"}

@router.post("/customer/decision")
async def customer_decision(
    decision_data: CustomerDecision,
    current_customer: User = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    # Get the vendor response
    vendor_response = db.query(VendorResponse).filter(
        VendorResponse.id == decision_data.response_id
    ).first()
    
    if not vendor_response:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor response not found"
        )
    
    # Check if customer owns the request
    request = db.query(Request).filter(Request.id == vendor_response.request_id).first()
    if request.customer_id != current_customer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to make decision on this request"
        )
    
    # Update vendor response with customer decision
    vendor_response.customer_decision = decision_data.decision
    db.commit()
    
    # If customer accepted, reject all other responses for this request
    if decision_data.decision == ResponseStatus.ACCEPTED:
        other_responses = db.query(VendorResponse).filter(
            VendorResponse.request_id == vendor_response.request_id,
            VendorResponse.id != vendor_response.id
        ).all()
        
        for response in other_responses:
            response.customer_decision = ResponseStatus.REJECTED
        
        # Disable chat rooms for rejected vendors
        other_chat_rooms = db.query(ChatRoom).filter(
            ChatRoom.request_id == vendor_response.request_id,
            ChatRoom.vendor_id != vendor_response.vendor_id
        ).all()
        
        for chat_room in other_chat_rooms:
            chat_room.status = ChatRoomStatus.DISABLED
        
        # Update request status
        request.status = RequestStatus.ACCEPTED
        db.commit()
    
    # Create notification for vendor
    vendor = db.query(User).filter(User.id == vendor_response.vendor_id).first()
    if vendor:
        if decision_data.decision == ResponseStatus.ACCEPTED:
            notification_title = "Customer Accepted Your Offer"
            notification_message = f"Customer {current_customer.name} has accepted your offer for request #{vendor_response.request_id}. You can now start the work."
        else:
            notification_title = "Customer Rejected Your Offer"
            notification_message = f"Customer {current_customer.name} has rejected your offer for request #{vendor_response.request_id}."
        
        create_notification(
            db=db,
            user_id=vendor.id,
            title=notification_title,
            message=notification_message,
            notification_type="customer_decision",
            related_request_id=vendor_response.request_id,
            related_vendor_response_id=vendor_response.id
        )
    
    # Log admin action
    action = "customer_accepted" if decision_data.decision == ResponseStatus.ACCEPTED else "customer_rejected"
    log_admin_action(
        db,
        action,
        current_customer.id,
        f"Customer {current_customer.name} {decision_data.decision} vendor response {decision_data.response_id}"
    )
    
    return {"message": "Decision recorded successfully"}

@router.get("/customer", response_model=List[RequestResponse])
async def get_customer_requests(
    current_customer: User = Depends(get_current_customer),
    db: Session = Depends(get_db)
):
    # Get all requests by this customer with vendor responses and vendor info
    requests = db.query(Request).options(
        joinedload(Request.vendor_responses).joinedload(VendorResponse.vendor)
    ).filter(Request.customer_id == current_customer.id).all()
    return [RequestResponse.from_orm(req) for req in requests]

@router.get("/vendor/responses", response_model=List[dict])
async def get_vendor_responses(
    current_vendor: User = Depends(get_current_vendor),
    db: Session = Depends(get_db)
):
    # Get all responses by this vendor with customer decisions
    responses = db.query(VendorResponse).filter(
        VendorResponse.vendor_id == current_vendor.id
    ).all()
    
    response_data = []
    for response in responses:
        request = db.query(Request).filter(Request.id == response.request_id).first()
        customer = db.query(User).filter(User.id == request.customer_id).first()
        # Get vendor info
        vendor = db.query(User).filter(User.id == response.vendor_id).first()
        response_data.append({
            "id": response.id,
            "request_id": response.request_id,
            "status": response.status,
            "price": response.price,
            "customer_decision": response.customer_decision,
            "created_at": response.created_at,
            "request": {
                "id": request.id,
                "service_code": request.service_code,
                "description": request.description,
                "pincode": request.pincode,
                "location": request.location,
                "photo_url": request.photo_url,
                "status": request.status,
                "customer": {
                    "id": customer.id,
                    "name": customer.name,
                    "email": customer.email,
                    "location": customer.location,
                    "phone": customer.phone
                },
                "vendor": {
                    "id": vendor.id,
                    "name": vendor.name,
                    "email": vendor.email,
                    "location": vendor.location,
                    "phone": vendor.phone
                }
            }
        })
    
    return response_data 