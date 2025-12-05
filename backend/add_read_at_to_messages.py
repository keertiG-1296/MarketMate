from sqlalchemy import create_engine, text
from config import settings

def add_read_at_to_messages():
    """Add read_at column to messages table"""
    engine = create_engine(settings.DATABASE_URL)
    
    with engine.connect() as conn:
        try:
            # Add read_at column to messages table
            conn.execute(text("""
                ALTER TABLE messages 
                ADD COLUMN read_at DATETIME NULL
            """))
            conn.commit()
            print("✓ Successfully added read_at column to messages table")
        except Exception as e:
            print(f"Error adding read_at column: {e}")
            # Check if column already exists
            try:
                conn.execute(text("SELECT read_at FROM messages LIMIT 1"))
                print("✓ read_at column already exists")
            except:
                print("✗ Column does not exist and could not be created")

if __name__ == "__main__":
    add_read_at_to_messages() 