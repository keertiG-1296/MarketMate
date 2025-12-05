from fuzzywuzzy import fuzz
import re
from sqlalchemy.orm import Session
from models import AdminLog, User, Notification

def normalize_location(location: str) -> str:
    """Normalize location string for better matching"""
    # Convert to lowercase and remove extra spaces
    normalized = re.sub(r'\s+', ' ', location.lower().strip())
    # Remove common punctuation
    normalized = re.sub(r'[^\w\s]', '', normalized)
    return normalized

def fuzzy_location_match(location1: str, location2: str, threshold: int = 80) -> bool:
    """Check if two locations match using fuzzy string matching"""
    norm1 = normalize_location(location1)
    norm2 = normalize_location(location2)
    
    # Check exact match first
    if norm1 == norm2:
        return True
    
    # Check if one location contains the other
    if norm1 in norm2 or norm2 in norm1:
        return True
    
    # Use fuzzy matching
    ratio = fuzz.ratio(norm1, norm2)
    partial_ratio = fuzz.partial_ratio(norm1, norm2)
    token_sort_ratio = fuzz.token_sort_ratio(norm1, norm2)
    
    # Return True if any ratio is above threshold
    return max(ratio, partial_ratio, token_sort_ratio) >= threshold

def log_admin_action(db: Session, action: str, user_id: int = None, details: str = None):
    """Log an action for admin monitoring"""
    admin_log = AdminLog(
        action=action,
        user_id=user_id,
        details=details
    )
    db.add(admin_log)
    db.commit()
    return admin_log

def match_vendors_to_request(db: Session, request_location: str, device_type: str) -> list:
    """Find vendors that match a service request based on location and service type"""
    vendors = db.query(User).filter(User.role == "vendor").all()
    matching_vendors = []
    
    for vendor in vendors:
        # Check if vendor provides the requested service type
        vendor_services = vendor.services.lower().split(',') if vendor.services else []
        service_match = any(device_type.lower() in service.strip() for service in vendor_services)
        
        # Check location match
        location_match = False
        if vendor.location:
            location_match = fuzzy_location_match(request_location, vendor.location)
        
        if service_match and location_match:
            matching_vendors.append(vendor)
    
    return matching_vendors

def create_notification(
    db: Session, 
    user_id: int, 
    title: str, 
    message: str, 
    notification_type: str,
    related_request_id: int = None,
    related_vendor_response_id: int = None
) -> Notification:
    """Create a notification for a user"""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type,
        related_request_id=related_request_id,
        related_vendor_response_id=related_vendor_response_id
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification 