# MarketMate

A full-stack web application for connecting customers with electronic service vendors.

## Working model
https://drive.google.com/file/d/1_RVQP0vMLiGq0tQWiG4EnrUA_JiFFL3J/view?usp=sharing

## 🚀 Features

- **Multi-role Authentication**: Customer, Vendor, and Admin roles
- **Smart Matching**: AI-powered vendor-customer matching based on service type and location
- **Real-time Dashboard**: Live updates for all user types
- **Admin Analytics**: Comprehensive logging and analytics
- **Modern UI**: Responsive design with animations

## 🛠️ Tech Stack

### Frontend
- React.js with TypeScript
- Tailwind CSS for styling
- ReactPlayer for video embedding
- Framer Motion for animations
- Axios for API communication

### Backend
- FastAPI (Python)
- MySQL database
- SQLAlchemy ORM
- JWT authentication
- Pydantic for data validation

## 📁 Project Structure

```
sesh/
├── frontend/          # React.js application
├── backend/           # FastAPI application
├── database/          # Database schemas and migrations
└── docs/             # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- Python (v3.8+)
- MySQL (v8.0+)

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE sesh_db;
```

## 🔐 User Roles

1. **Customer**: Create service requests, view vendor responses, accept/reject quotes
2. **Vendor**: View matching requests, provide quotes, track customer decisions
3. **Admin**: Monitor all activities, view analytics, manage system

## 📊 API Endpoints

- `POST /auth/customer/signup` - Customer registration
- `POST /auth/vendor/signup` - Vendor registration
- `POST /auth/login` - User login
- `POST /requests/create` - Create service request
- `GET /requests/vendor` - Get matching requests for vendors
- `POST /requests/respond` - Vendor response with pricing
- `POST /requests/customer/decision` - Customer decision on vendor quote
- `GET /admin/dashboard` - Admin analytics and logs

## 🎯 Key Features

- **Fuzzy Location Matching**: Smart vendor-customer matching using location algorithms
- **Real-time Updates**: Live dashboard updates for all user types
- **Multi-vendor Support**: Multiple vendors can respond to single requests
- **Admin Monitoring**: Comprehensive logging and analytics
- **Modern UI/UX**: Responsive design with smooth animations 
