#!/usr/bin/env python3
"""
Database Fix Script for SESH
This script will recreate all database tables and ensure they have the correct schema.
"""

from sqlalchemy import text
from database import engine, SessionLocal
from models import Base
import sys

def recreate_database():
    """Recreate all database tables"""
    print("🔄 Recreating database tables...")
    
    try:
        # Drop all existing tables
        Base.metadata.drop_all(bind=engine)
        print("✅ Dropped existing tables")
        
        # Create all tables with current schema
        Base.metadata.create_all(bind=engine)
        print("✅ Created all tables with current schema")
        
        # Verify tables were created
        with engine.connect() as conn:
            result = conn.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result]
            print(f"📋 Created tables: {', '.join(tables)}")
            
        return True
        
    except Exception as e:
        print(f"❌ Error recreating database: {str(e)}")
        return False

def verify_database_connection():
    """Verify database connection"""
    print("🔍 Testing database connection...")
    
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("✅ Database connection successful")
            return True
    except Exception as e:
        print(f"❌ Database connection failed: {str(e)}")
        print("💡 Please check your MySQL server is running and the database exists")
        return False

def main():
    print("🚀 SESH Database Fix Script")
    print("=" * 40)
    
    # Test database connection first
    if not verify_database_connection():
        print("\n❌ Cannot proceed without database connection")
        print("Please ensure:")
        print("1. MySQL server is running")
        print("2. Database 'sesh_db' exists")
        print("3. Database credentials in config.py are correct")
        sys.exit(1)
    
    # Recreate database tables
    if recreate_database():
        print("\n✅ Database setup completed successfully!")
        print("\n🎉 You can now:")
        print("1. Start the backend server: uvicorn main:app --reload")
        print("2. Test signup/login functionality")
        print("3. Create test users through the web interface")
    else:
        print("\n❌ Database setup failed!")
        sys.exit(1)

if __name__ == "__main__":
    main()
