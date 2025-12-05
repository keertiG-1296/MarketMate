# SESH Website Setup Guide

## Prerequisites
- Python 3.8+
- Node.js 14+
- MySQL database
- Git

## Step 1: Database Setup

### 1.1 Create MySQL Database
```sql
CREATE DATABASE sesh_db;
USE sesh_db;
```

### 1.2 Update Database Schema
Run the following SQL commands in your MySQL client:

```sql
-- Update users table to add missing columns
ALTER TABLE users
  ADD COLUMN location VARCHAR(200) NULL,
  ADD COLUMN services TEXT NULL,
  ADD COLUMN pincode VARCHAR(10) NULL,
  ADD COLUMN phone VARCHAR(20) NULL,
  ADD COLUMN shop_name VARCHAR(200) NULL;

-- Update requests table to add missing columns
ALTER TABLE requests
  ADD COLUMN service_code VARCHAR(10) NULL,
  ADD COLUMN pincode VARCHAR(10) NULL;

-- Update existing requests to have default values
UPDATE requests SET service_code = 'ES01' WHERE service_code IS NULL;
UPDATE requests SET pincode = '580021' WHERE pincode IS NULL;

-- Make service_code and pincode NOT NULL after setting default values
ALTER TABLE requests 
  MODIFY COLUMN service_code VARCHAR(10) NOT NULL,
  MODIFY COLUMN pincode VARCHAR(10) NOT NULL;
```

## Step 2: Backend Setup

### 2.1 Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2.2 Start Backend Server
```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: http://localhost:8000
API Documentation: http://localhost:8000/docs

## Step 3: Frontend Setup

### 3.1 Install Node.js Dependencies
```bash
cd frontend
npm install
```

### 3.2 Start Frontend Server
```bash
cd frontend
npm start
```

The frontend will be available at: http://localhost:3000

## Step 4: Test the Application

### 4.1 Test Sign Up
1. Go to http://localhost:3000
2. Click "Sign up"
3. Choose Customer or Vendor
4. Fill in all required fields including pincode
5. Submit the form

### 4.2 Test Sign In
1. Use the credentials from sign up
2. Login should work and redirect to appropriate dashboard

### 4.3 Test Service Request (Customer)
1. Login as a customer
2. Click "Create Service Request"
3. Select a service from the dropdown
4. Fill in description and pincode
5. Submit the request

### 4.4 Test Vendor Matching
1. Login as a vendor with matching service codes and pincode
2. Check if the customer's request appears in vendor dashboard

## Troubleshooting

### Common Issues:

1. **"Invalid to fetch" Error**
   - Make sure backend is running on port 8000
   - Check browser console for CORS errors
   - Verify database connection

2. **Database Column Errors**
   - Run the SQL commands in Step 1.2
   - Restart the backend server

3. **CORS Issues**
   - Backend CORS is already configured
   - Check if frontend is running on port 3000

4. **Port Already in Use**
   - Kill existing processes: `lsof -ti:8000 | xargs kill -9`
   - Or use different ports in config

### Backend Logs
Check backend terminal for detailed error messages when making requests.

### Frontend Logs
Check browser console (F12) for network errors and JavaScript errors.

## Features Implemented

✅ **Customer Dashboard**
- Service request form with dropdown
- Pincode field for location matching
- Service code selection matching vendor services

✅ **Vendor Matching**
- Requests only show to vendors with matching service codes
- Requests only show to vendors in the same pincode
- Automatic filtering based on service and location

✅ **Backend API**
- Updated request creation with service codes
- Vendor matching logic
- Database schema updates

✅ **Frontend Updates**
- Service dropdown instead of device type
- Pincode field for location matching
- Updated form validation

## Service Codes Available

The system supports 20 electrical service types:
- ES01: Switch & Socket Installation
- ES02: Light/Fan Installation & Repair
- ES03: MCB & Fuse Replacement
- ES04: Complete House Wiring
- ES05: Inverter Installation & Maintenance
- ES06: UPS Installation & Servicing
- ES07: Geyser Installation & Repair
- ES08: Kitchen Chimney Electrical Connection
- ES09: Home Electrical Inspection & Safety Check
- ES10: DB (Distribution Board) Repair & Installation
- ES11: Smart Home Setup (Alexa/Google Integration)
- ES12: Earthing & Grounding
- ES13: Load Capacity Analysis
- ES14: Generator Wiring (for Backup)
- ES15: Appliance Fuse/Wire Repair (AC, Fridge, etc.)
- ES16: Phase Conversion (Single <-> Three Phase)
- ES17: Office/Commercial Wiring
- ES18: Industrial Machinery Electrical Setup
- ES19: Panel Board Maintenance
- ES20: Surge Protection Device Installation

## Next Steps

1. Test the complete flow
2. Add more vendors with different service codes
3. Test the matching algorithm
4. Add more features as needed

For any issues, check the backend logs and browser console for detailed error messages. 