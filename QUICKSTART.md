# 🚀 Quick Start Guide

## Prerequisites
- **Docker & Docker Compose** (recommended)
- OR Python 3.9+, Node.js 16+, MongoDB

## 🐳 Quick Start with Docker (Recommended)

### 1. Clone and Navigate
```bash
cd "Real-Time Skin Health Digital Twin"
```

### 2. Create Environment File
```bash
copy backend\.env.example backend\.env
```

Edit `backend/.env` and set your configurations.

### 3. Start All Services
```bash
docker-compose up -d
```

This will start:
- **MongoDB** on port 27017
- **FastAPI Backend** on port 8000
- **Web App** on port 3000

### 4. Access the Application
- **Web App**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs
- **API**: http://localhost:8000/api

### 5. Seed Sample Data
```bash
# Seed products
curl -X POST http://localhost:8000/api/products/seed

# Seed medicines
curl -X POST http://localhost:8000/api/medicine/seed

# Seed specialists
curl -X POST http://localhost:8000/api/specialists/seed
```

## 💻 Manual Setup (Without Docker)

### 1. Setup MongoDB
Install and start MongoDB on your system, or use MongoDB Atlas (cloud).

### 2. Setup Backend
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
copy .env.example .env
# Edit .env with your settings

# Run the backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Setup Web App
```bash
cd web

# Serve with Python HTTP server
python -m http.server 3000

# OR use any static file server like:
# npx serve -p 3000
# Or use VS Code Live Server extension
```

### 4. Access
- Web: http://localhost:3000
- API: http://localhost:8000

## 📱 Mobile App (React Native)

The mobile app structure is ready for development:

```bash
cd mobile
npm install
npx react-native run-android
# or
npx react-native run-ios
```

## 🧪 Testing the Application

### 1. Register a New User
- Go to http://localhost:3000
- Click on "Register" tab
- Fill in your details
- Click "Create Account"

### 2. Login
- Enter your email and password
- Click "Sign In"

### 3. Upload and Analyze Face Image
- Navigate to "3D Face Scan" section
- Upload or drag & drop a face image
- Click "Analyze in 3D"
- View the AI analysis results

### 4. Explore Features
- **Product Match**: See recommended skincare products
- **Medicine Guide**: Get personalized medicine recommendations
- **Color Suggestions**: Find perfect dress colors for your skin tone
- **Find Specialists**: Locate dermatologists near you (with map)
- **History**: View your scan history and track progress

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Profile
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update profile
- `GET /api/users/stats` - Get user statistics

### Skin Analysis
- `POST /api/scan/analyze` - Analyze face image
- `GET /api/scan/history` - Get scan history
- `GET /api/scan/{id}` - Get specific scan

### Products
- `GET /api/products/recommendations` - Get personalized recommendations
- `GET /api/products` - List all products

### Medicine
- `GET /api/medicine/recommendations` - Get personalized medicine guidance
- `GET /api/medicine` - List all medicines

### Specialists
- `GET /api/specialists/nearby?latitude={lat}&longitude={lng}` - Find nearby specialists
- `GET /api/specialists` - List all specialists

## 🔧 Configuration

### Environment Variables (backend/.env)
```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=skin_health_db
JWT_SECRET_KEY=your-secret-key-change-in-production-min-32-chars
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### API Configuration (web/js/dashboard.js & login.js)
Update `API_BASE_URL` if your backend is running on a different port:
```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

## 📊 Database Collections

- **users** - User accounts and profiles
- **scans** - Skin analysis records
- **products** - Skincare product catalog
- **medicines** - Medicine recommendations database
- **specialists** - Dermatologist directory with geolocation

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Windows: Find and kill process
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### MongoDB Connection Error
- Ensure MongoDB is running
- Check the connection string in `.env`
- For Docker: ensure containers are running with `docker-compose ps`

### CORS Errors
- Check `ALLOWED_ORIGINS` in backend/app/core/config.py
- Ensure your frontend URL is listed

## 📦 Production Deployment

### Using Docker
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables for Production
- Set strong `JWT_SECRET_KEY`
- Use MongoDB Atlas or secured MongoDB instance
- Set `DEBUG=False`
- Configure proper CORS origins
- Use HTTPS/SSL certificates

## 🎯 Next Steps

1. **Add Real ML Models**: Replace demo ML service with trained models
2. **Mobile App**: Complete React Native implementation
3. **Real-time Updates**: Implement WebSocket for live notifications
4. **Payment Integration**: Add subscription or one-time payment
5. **Advanced Analytics**: Add detailed skin health tracking charts
6. **Social Features**: Allow users to share progress
7. **Telemedicine**: Add video consultation with dermatologists

## 📞 Support

For issues or questions:
- Check the API documentation: http://localhost:8000/docs
- Review the logs: `docker-compose logs -f backend`
- Ensure all services are running: `docker-compose ps`

---

**Built with ❤️ for better skin health**
