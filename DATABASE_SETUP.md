# Database Setup Guide for SESH

## 🚨 Current Issue
You're experiencing a 500 Internal Server Error during customer signup, which is likely due to missing or incorrectly configured database tables.

## 🔧 Quick Fix

### Step 1: Ensure MySQL is Running
```bash
# Check if MySQL is running
mysql -u root -p
```

### Step 2: Create Database (if not exists)
```sql
CREATE DATABASE IF NOT EXISTS sesh_db;
USE sesh_db;
```

### Step 3: Run Database Fix Script
```bash
cd cursorwebsite/backend
python fix_database.py
```

### Step 4: Start Backend Server
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 🔍 Manual Database Setup (Alternative)

If the automated script doesn't work, you can manually set up the database:

### 1. Connect to MySQL
```bash
mysql -u root -p
```

### 2. Create Database
```sql
CREATE DATABASE sesh_db;
USE sesh_db;
```

### 3. Run SQL Scripts
Execute the following SQL commands:

```sql
-- Create users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'vendor', 'admin') NOT NULL,
    location VARCHAR(200),
    services TEXT,
    pincode VARCHAR(10),
    phone VARCHAR(20),
    shop_name VARCHAR(200)
);

-- Create requests table
CREATE TABLE requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    service_code VARCHAR(10) NOT NULL,
    description TEXT NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    location VARCHAR(200),
    photo_url VARCHAR(500),
    status ENUM('pending', 'accepted', 'rejected', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id)
);

-- Create vendor_responses table
CREATE TABLE vendor_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    vendor_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    price FLOAT,
    customer_decision ENUM('pending', 'accepted', 'rejected'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(id),
    FOREIGN KEY (vendor_id) REFERENCES users(id)
);

-- Create chat_rooms table
CREATE TABLE chat_rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    customer_id INT NOT NULL,
    vendor_id INT NOT NULL,
    status ENUM('active', 'disabled', 'archived') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(id),
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (vendor_id) REFERENCES users(id)
);

-- Create messages table
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_room_id INT NOT NULL,
    sender_id INT NOT NULL,
    content TEXT NOT NULL,
    is_quote_highlight BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    FOREIGN KEY (chat_room_id) REFERENCES chat_rooms(id),
    FOREIGN KEY (sender_id) REFERENCES users(id)
);

-- Create admin_logs table
CREATE TABLE admin_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    user_id INT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create notifications table
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    related_request_id INT,
    related_vendor_response_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (related_request_id) REFERENCES requests(id),
    FOREIGN KEY (related_vendor_response_id) REFERENCES vendor_responses(id)
);
```

## 🧪 Test the Setup

### 1. Test Database Connection
```bash
cd cursorwebsite/backend
python -c "
from database import engine
from sqlalchemy import text
with engine.connect() as conn:
    result = conn.execute(text('SELECT 1'))
    print('Database connection successful!')
"
```

### 2. Test User Creation
```bash
curl -X POST "http://localhost:8000/auth/customer/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Customer",
    "email": "test@example.com",
    "password": "password123",
    "location": "Test Location",
    "pincode": "123456",
    "phone": "1234567890"
  }'
```

## 🔍 Troubleshooting

### Common Issues:

1. **MySQL Connection Error**
   - Ensure MySQL server is running
   - Check database credentials in `config.py`
   - Verify database `sesh_db` exists

2. **Table Already Exists Error**
   - Drop existing tables: `DROP TABLE IF EXISTS users, requests, vendor_responses, chat_rooms, messages, admin_logs, notifications;`

3. **Permission Denied**
   - Ensure MySQL user has proper permissions
   - Use `GRANT ALL PRIVILEGES ON sesh_db.* TO 'your_user'@'localhost';`

4. **Port Already in Use**
   - Kill existing process: `lsof -ti:8000 | xargs kill -9`
   - Or use different port: `uvicorn main:app --reload --port 8001`

## 📞 Support

If you continue to experience issues:

1. Check the backend logs for specific error messages
2. Verify all required Python packages are installed: `pip install -r requirements.txt`
3. Ensure the database URL in `config.py` is correct for your setup

## ✅ Success Indicators

After successful setup, you should see:
- ✅ Database tables created without errors
- ✅ Backend server starts without errors
- ✅ Customer signup works without 500 errors
- ✅ Login functionality works properly
