from database import engine
from models import Base

# Drop all tables and recreate them
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

print("Database tables recreated successfully!")
print("New tables include: users, requests, vendor_responses, chat_rooms, messages, admin_logs")

if __name__ == "__main__":
    recreate_tables() 