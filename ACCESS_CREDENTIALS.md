# 🔐 Real-Time Skin Health Digital Twin - Access Information

## 🌐 Web Application Access

### Application URLs
- **Login Page**: http://localhost:3000/login.html
- **Dashboard**: http://localhost:3000/dashboard.html
- **API Documentation**: http://localhost:8000/docs
- **API Base URL**: http://localhost:8000/api

---

## 👤 Demo User Credentials

Since the application doesn't have pre-seeded users, you need to **register a new account** first.

### Option 1: Register Through the Web Interface (Recommended)

1. Open http://localhost:3000/login.html in your browser
2. Click on the **"Register"** tab
3. Fill in the registration form:
   - **Name**: Enter your name (e.g., "John Doe")
   - **Email**: Enter your email (e.g., "john@example.com")
   - **Password**: Create a password (minimum 8 characters)
   - ✅ Check "I agree to Terms of Service"
4. Click **"Create Account"**
5. You'll be automatically logged in and redirected to the dashboard

### Option 2: Use These Suggested Demo Credentials

You can register with these credentials:
```
📧 Email: demo@skinhealth.com
🔐 Password: Demo@123
👤 Name: Demo User
```

---

## 🚀 Quick Start Guide

### 1. Access the Application
```
http://localhost:3000/login.html
```

### 2. Register a New Account
- Click the **"Register"** tab
- Enter your details
- Accept the terms
- Click **"Create Account"**

### 3. Login
- Use the credentials you just created
- Click **"Sign In"**

### 4. Explore Features
Once logged in, you can:
- ✅ **3D Face Scan**: Upload a face image for AI analysis
- ✅ **Product Recommendations**: Get personalized skincare product suggestions
- ✅ **Medicine Guide**: Receive medication recommendations
- ✅ **Color Suggestions**: Find the best dress colors for your skin tone
- ✅ **Find Specialists**: Locate dermatologists near you
- ✅ **View History**: Track your skin health progress over time

---

## 🔧 Server Status

### Backend API
- **Status**: ✅ Running
- **Port**: 8000
- **URL**: http://localhost:8000
- **Docs**: http://localhost:8000/docs

### Web Application
- **Status**: ✅ Running
- **Port**: 3000
- **URL**: http://localhost:3000

### Database
- **MongoDB**: ✅ Running
- **Port**: 27017
- **Database Name**: skin_health_db

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Profile
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update profile

### Skin Analysis
- `POST /api/scan/analyze` - Analyze face image
- `GET /api/scan/history` - Get scan history

### Products & Recommendations
- `GET /api/products/recommendations` - Get personalized products
- `GET /api/medicine/recommendations` - Get medicine guidance

---

## 🎯 Testing the Application

1. **Register**: Create a new account
2. **Login**: Sign in with your credentials
3. **Upload Image**: Go to "3D Face Scan" and upload a face image
4. **View Analysis**: See AI-powered skin analysis results
5. **Explore Features**: Try product recommendations, color suggestions, etc.

---

## 🛠️ Troubleshooting

### Can't Register?
- Make sure both servers are running (Backend on :8000, Web on :3000)
- Check that MongoDB is running
- Try using a different email address

### Login Not Working?
- Verify you're using the correct email and password
- Password must be at least 6 characters for login
- Clear browser cache and try again

### API Not Responding?
- Check backend terminal for errors
- Verify MongoDB service is running
- Restart the backend server if needed

---

## 🔄 Restart Servers

If you need to restart the servers:

### Backend
```bash
cd backend
venv\Scripts\activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Web Server
```bash
cd web
python -m http.server 3000
```

---

## 📞 Support

For issues:
- Check API documentation: http://localhost:8000/docs
- View backend logs in terminal
- Ensure all services are running

---

**Built with ❤️ for better skin health**

Last Updated: February 5, 2026
