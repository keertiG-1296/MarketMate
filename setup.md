# SESH - Smart Electronic Service Hub Setup Guide

## 🚀 Quick Start

This guide will help you set up and run the Smart Electronic Service Hub (SESH) application.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

- **Python 3.8+**
- **Node.js 16+**
- **MySQL 8.0+**
- **Git**

## 🗄️ Database Setup

1. **Create MySQL Database:**
   ```sql
   CREATE DATABASE sesh_db;
   ```

2. **Update Database Configuration:**
   Edit `backend/config.py` and update the `DATABASE_URL` with your MySQL credentials:
   ```python
   DATABASE_URL: str = "mysql+pymysql://username:password@localhost:3306/sesh_db"
   ```

## 🔧 Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment:**
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Run the backend server:**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

The backend will be available at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

## 🎨 Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

The frontend will be available at: `http://localhost:3000`

## 🔐 Initial Admin User

To create an admin user, you can use the API directly:

```bash
curl -X POST "http://localhost:8000/auth/admin/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@sesh.com",
    "password": "admin123"
  }'
```

## 🧪 Testing the Application

### 1. Create Test Users

**Customer Registration:**
```bash
curl -X POST "http://localhost:8000/auth/customer/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Customer",
    "email": "customer@test.com",
    "password": "password123",
    "location": "Vidyanagar Hubli"
  }'
```

**Vendor Registration:**
```bash
curl -X POST "http://localhost:8000/auth/vendor/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tech Repair Shop",
    "email": "vendor@test.com",
    "password": "password123",
    "location": "Vidyanagar Hubli",
    "services": "laptop repair, phone repair, tablet repair"
  }'
```

### 2. Test the Workflow

1. **Login as Customer** at `http://localhost:3000/login`
2. **Create a service request** for laptop repair
3. **Login as Vendor** at `http://localhost:3000/login`
4. **View matching requests** and respond with a price
5. **Login as Customer** again to accept/reject vendor offers
6. **Login as Admin** to view analytics and activity logs

## 📊 API Endpoints

### Authentication
- `POST /auth/customer/signup` - Customer registration
- `POST /auth/vendor/signup` - Vendor registration
- `POST /auth/login` - User login

### Requests
- `POST /requests/create` - Create service request
- `GET /requests/customer` - Get customer's requests
- `GET /requests/vendor` - Get matching requests for vendors
- `POST /requests/respond` - Vendor response with pricing
- `POST /requests/customer/decision` - Customer decision on vendor quote

### Admin
- `GET /admin/dashboard` - Admin analytics and logs
- `GET /admin/logs` - Get admin logs with pagination
- `GET /admin/requests` - Get all requests with details
- `GET /admin/users` - Get all users with statistics

## 🔍 Key Features

### Smart Matching
- **Fuzzy Location Matching**: Uses fuzzy string matching to connect vendors and customers in similar locations
- **Service Type Matching**: Matches vendor services with customer device types
- **Real-time Updates**: Live dashboard updates for all user types

### User Roles

**Customer:**
- Create service requests
- View vendor responses
- Accept/reject vendor quotes
- Track request status

**Vendor:**
- View matching service requests
- Respond with pricing
- Track customer decisions
- Manage service offerings

**Admin:**
- Monitor all activities
- View analytics and statistics
- Access detailed logs
- Manage system operations

## 🛠️ Development

### Backend Structure
```
backend/
├── main.py              # FastAPI application
├── config.py            # Configuration settings
├── database.py          # Database connection
├── models.py            # SQLAlchemy models
├── schemas.py           # Pydantic schemas
├── auth.py              # Authentication utilities
├── utils.py             # Utility functions
└── routers/             # API route handlers
    ├── auth.py          # Authentication routes
    ├── requests.py      # Request management routes
    └── admin.py         # Admin routes
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/      # Reusable components
│   ├── contexts/        # React contexts
│   ├── pages/           # Page components
│   ├── App.tsx          # Main app component
│   └── index.tsx        # Entry point
├── public/              # Static assets
└── package.json         # Dependencies
```

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Error:**
   - Verify MySQL is running
   - Check database credentials in `config.py`
   - Ensure database `sesh_db` exists

2. **Frontend Build Errors:**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Node.js version: `node --version`

3. **CORS Errors:**
   - Verify backend is running on port 8000
   - Check CORS settings in `backend/main.py`

4. **Authentication Issues:**
   - Clear browser localStorage
   - Check JWT token expiration
   - Verify API endpoints

### Logs

- **Backend logs**: Check terminal where uvicorn is running
- **Frontend logs**: Check browser developer console
- **Database logs**: Check MySQL error logs

## 📈 Performance

- **Database**: Uses MySQL with optimized queries
- **Caching**: Consider adding Redis for session management
- **CDN**: Use CDN for static assets in production
- **Load Balancing**: Deploy multiple backend instances

## 🔒 Security

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt password hashing
- **CORS Protection**: Configured CORS middleware
- **Input Validation**: Pydantic schema validation
- **SQL Injection Protection**: SQLAlchemy ORM

## 🚀 Deployment

### Production Checklist

1. **Environment Variables:**
   - Set `SECRET_KEY` for JWT
   - Configure production database URL
   - Set `DEBUG=False`

2. **Database:**
   - Use production MySQL instance
   - Set up database backups
   - Configure connection pooling

3. **Frontend:**
   - Build for production: `npm run build`
   - Serve with nginx or similar
   - Configure HTTPS

4. **Backend:**
   - Use Gunicorn with uvicorn workers
   - Set up reverse proxy (nginx)
   - Configure SSL/TLS

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation at `/docs`
3. Check GitHub issues (if applicable)
4. Contact development team

---

**Happy coding! 🎉** 