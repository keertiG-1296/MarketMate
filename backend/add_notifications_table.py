from database import engine
from models import Base, Notification

def add_notifications_table():
    """Add notifications table to the database"""
    try:
        # Create the notifications table
        Notification.__table__.create(engine, checkfirst=True)
        print("✅ Notifications table created successfully!")
    except Exception as e:
        print(f"❌ Error creating notifications table: {e}")

if __name__ == "__main__":
    add_notifications_table() 