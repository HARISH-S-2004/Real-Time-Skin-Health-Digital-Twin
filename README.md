# 🔬 Real-Time Skin Health Digital Twin (AI-Dermatology Companion)

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 Overview

An AI-powered dermatology companion that creates a real-time 3D digital twin of your skin health through daily face scans, providing personalized skincare recommendations, product compatibility checks, medicine guidance, and dermatologist consultation support.

## ✨ Features

### 🎯 Core Features
- **🔐 Authentication System**: Secure JWT-based login/register
- **📊 Interactive Dashboard**: Real-time skin health metrics
- **🧴 Product Compatibility**: AI-powered product recommendations
- **💊 Medicine Guidance**: Personalized medication suggestions
- **👗 Dress Color Suggestions**: AI-based color matching for your skin tone
- **👨‍⚕️ Dermatologist Support**: Find nearby specialists with map integration
- **📸 Image Upload & 3D Scan**: Convert 2D face images to interactive 3D models
- **🧠 Deep Learning Analysis**: Real-time skin condition detection

### 🗺️ Location Features
- Interactive map showing nearby dermatologists
- Appointment booking integration
- Clinic reviews and ratings

### 📱 Cross-Platform
- Web Application (responsive design)
- Mobile App (iOS & Android via React Native)

## 🏗️ Project Structure

```
Real-Time-Skin-Health-Digital-Twin/
├── web/                      # Web application
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   ├── css/
│   ├── js/
│   └── assets/
├── mobile/                   # React Native mobile app
│   ├── src/
│   ├── android/
│   ├── ios/
│   └── package.json
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── ml/                       # Machine Learning models
│   ├── models/
│   ├── training/
│   ├── inference/
│   └── utils/
├── docker/                   # Docker configurations
│   ├── docker-compose.yml
│   ├── Dockerfile.backend
│   ├── Dockerfile.web
│   └── nginx.conf
└── docs/                     # Documentation
    ├── API.md
    └── DEPLOYMENT.md
```

## 🚀 Technology Stack

### Frontend (Web)
- **HTML5** - Semantic structure
- **CSS3** - Modern styling with animations
- **JavaScript (ES6+)** - Interactive functionality
- **Three.js** - 3D skin twin visualization
- **Leaflet.js** - Interactive maps
- **Chart.js** - Data visualization

### Frontend (Mobile)
- **React Native** - Cross-platform mobile development
- **React Navigation** - Navigation system
- **Axios** - API communication
- **AsyncStorage** - Local data storage

### Backend
- **FastAPI** - High-performance Python API framework
- **MongoDB** - NoSQL database
- **PyTorch/TensorFlow** - Deep learning
- **JWT** - Authentication
- **WebSocket** - Real-time updates

### ML/AI
- **CNNs** - Skin condition classification
- **U-Net** - Image segmentation
- **MediaPipe** - Face mesh detection
- **OpenCV** - Image processing

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy & static file serving

## 📦 Installation

### Prerequisites
- Python 3.9+
- Node.js 16+
- Docker & Docker Compose
- MongoDB

### Quick Start with Docker

```bash
# Clone the repository
git clone <repository-url>
cd Real-Time-Skin-Health-Digital-Twin

# Start all services
docker-compose up -d

# Access the application
# Web: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Manual Setup

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### Web Setup
```bash
cd web
# Serve with any static server
python -m http.server 3000
```

#### Mobile Setup
```bash
cd mobile
npm install
npx react-native run-android  # or run-ios
```

## 🔧 Configuration

### Environment Variables

Create `.env` files in respective directories:

**Backend (.env)**
```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=skin_health_db
JWT_SECRET=your-secret-key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

**Mobile (.env)**
```env
API_BASE_URL=http://localhost:8000
GOOGLE_MAPS_API_KEY=your-api-key
```

## 📖 Usage

1. **Register/Login**: Create an account or login
2. **Upload Face Image**: Take or upload a photo
3. **View 3D Analysis**: See your skin's 3D digital twin
4. **Get Recommendations**: Receive personalized product and medicine suggestions
5. **Find Dermatologists**: Locate nearby specialists on the map
6. **Track Progress**: Monitor your skin health over time

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Mobile tests
cd mobile
npm test
```

## 🚢 Deployment

### Production Deployment
```bash
# Build and deploy with Docker
docker-compose -f docker-compose.prod.yml up -d
```

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment instructions.

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## 📄 License

This project is licensed under the MIT License.

## 📧 Contact

For questions or support, please contact: [harishselvam9998@gmail.com]

## 🙏 Acknowledgments

- Medical professionals for domain expertise
- Open-source community for amazing tools
- Research papers on dermatological AI

---

**Built with ❤️ for better skin health**
