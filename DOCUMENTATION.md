# 🔬 Real-Time Skin Health Digital Twin - Complete Project Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Setup & Installation](#setup--installation)
7. [API Documentation](#api-documentation)
8. [Database Schema](#database-schema)
9. [Machine Learning](#machine-learning)
10. [Deployment](#deployment)
11. [Future Enhancements](#future-enhancements)

---

## 🎯 Project Overview

**Real-Time Skin Health Digital Twin** is an AI-powered dermatology companion application that creates a real-time 3D digital twin of users' skin health through daily face scans. The system provides personalized skincare recommendations, product compatibility checks, medicine guidance, dress color suggestions, and dermatologist consultation support.

### Key Objectives
- 🔬 **AI-Powered Analysis**: Deep learning models analyze skin parameters
- 🎨 **3D Visualization**: Interactive 3D digital twin of user's face
- 🧴 **Smart Recommendations**: Personalized product and medicine suggestions
- 🗺️ **Location Services**: Find nearby dermatologists with map integration
- 📊 **Progress Tracking**: Monitor skin health improvements over time
- 📱 **Cross-Platform**: Web and mobile applications

---

## ✨ Features

### Core Features

#### 1. **Authentication System**
- User registration and login with JWT
- Secure password hashing with bcrypt
- Session management
- OAuth integration (Google, Apple) - Ready for implementation

#### 2. **3D Face Scanning & Analysis**
- Image upload (drag & drop or file picker)
- AI-powered skin analysis
- Real-time parameter detection:
  - Skin health score
  - Hydration level
  - Pore quality
  - Pigmentation analysis
  - Texture assessment
  - Elasticity measurement
  - Radiance evaluation
- Condition detection (acne, sun damage, dehydration, etc.)
- 3D visualization with Three.js

#### 3. **Product Compatibility**
- AI-based product matching
- Personalized recommendations based on:
  - Skin type
  - Detected conditions
  - Current health score
- Product filtering by category:
  - Cleansers
  - Moisturizers
  - Serums
  - Sunscreens
- Match percentage scoring

#### 4. **Medicine Guidance**
- Condition-based medicine recommendations
- Detailed information:
  - Purpose and benefits
  - Dosage instructions
  - Frequency and duration
  - Warnings and side effects
- Medical disclaimer compliance

#### 5. **Dress Color Suggestions**
- AI-analyzed skin tone detection
- Undertone identification (warm/cool/neutral)
- Color palette recommendations:
  - Best colors for your skin tone
  - Good alternatives
  - Colors to avoid
- Interactive color swatches

#### 6. **Dermatologist Finder**
- Geospatial search with MongoDB 2dsphere
- Interactive map using Leaflet.js
- Specialist information:
  - Name and specialty
  - Rating and reviews
  - Experience
  - Contact details
  - Distance from user
- Click to view on map

#### 7. **Scan History & Analytics**
- Timeline view of all scans
- Health score trends
- Comparative analysis
- Progress tracking charts

---

## 🏗️ Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
├─────────────────────┬───────────────────────────────────────┤
│   Web Application   │      Mobile Application (React Native) │
│   (HTML/CSS/JS)     │      (iOS + Android)                  │
│   - Three.js 3D     │      - Native Camera                   │
│   - Chart.js        │      - Native Maps                     │
│   - Leaflet Maps    │      - Push Notifications             │
└──────────┬──────────┴──────────────┬────────────────────────┘
           │                         │
           └─────────────┬───────────┘
                         │ HTTP/HTTPS (REST API)
┌─────────────────────────┴─────────────────────────┐
│              API GATEWAY (FastAPI)                 │
│  - Authentication & Authorization (JWT)            │
│  - Request Validation (Pydantic)                   │
│  - CORS Middleware                                 │
│  - Rate Limiting                                   │
└──────────┬──────────────────────┬──────────────────┘
           │                      │
    ┌──────┴────────┐     ┌──────┴──────────────┐
    │   ML Service  │     │   Database Layer    │
    │   (AI/DL)     │     │   (MongoDB)         │
    │               │     │                     │
    │ - CNN Models  │     │ - Users Collection  │
    │ - U-Net       │     │ - Scans Collection  │
    │ - MediaPipe   │     │ - Products DB       │
    │ - Skin Tone   │     │ - Specialists DB    │
    └───────────────┘     └─────────────────────┘
```

### Data Flow

1. **User Authentication**
   ```
   User → Login Form → FastAPI → MongoDB → JWT Token → Local Storage
   ```

2. **Face Scan Analysis**
   ```
   User → Upload Image → FastAPI → ML Service → Analysis Results → 
   → Save to MongoDB → Return to Frontend → 3D Visualization
   ```

3. **Product Recommendations**
   ```
   User → View Products → Get Latest Scan → Match Algorithm → 
   → Filter Products → Sort by Score → Display to User
   ```

---

## 💻 Technology Stack

### Frontend (Web)
| Technology | Purpose | Version |
|-----------|---------|---------|
| HTML5 | Structure | Latest |
| CSS3 | Styling | Latest |
| JavaScript (ES6+) | Logic | Latest |
| Three.js | 3D Visualization | r128 |
| Chart.js | Data Visualization | 4.4.0 |
| Leaflet.js | Interactive Maps | 1.9.4 |

**Design Features:**
- Glassmorphism effects
- Gradient backgrounds
- Dark theme (medical-grade)
- Smooth animations and transitions
- Responsive design

### Frontend (Mobile)
| Technology | Purpose | Version |
|-----------|---------|---------|
| React Native | Cross-platform | 0.73.2 |
| React Navigation | Navigation | 6.x |
| AsyncStorage | Local Storage | 1.21.0 |
| Axios | HTTP Client | 1.6.5 |
| Linear Gradient | Gradients | 2.8.3 |
| Vector Icons | Icons | 10.0.3 |

### Backend
| Technology | Purpose | Version |
|-----------|---------|---------|
| Python | Language | 3.11+ |
| FastAPI | Web Framework | 0.109.0 |
| Uvicorn | ASGI Server | 0.27.0 |
| Pydantic | Data Validation | 2.5.3 |
| Motor | Async MongoDB | 3.3.2 |
| PyMongo | MongoDB Driver | 4.6.1 |
| python-jose | JWT | 3.3.0 |
| passlib | Password Hashing | 1.7.4 |

### Machine Learning / AI
| Technology | Purpose | Version |
|-----------|---------|---------|
| PyTorch | Deep Learning | 2.1.2 |
| TensorFlow | Deep Learning | 2.15.0 |
| OpenCV | Image Processing | 4.9.0 |
| MediaPipe | Face Detection | 0.10.9 |
| NumPy | Numerical Computing | 1.26.3 |
| Pillow | Image Handling | 10.2.0 |
| scikit-learn | ML Utilities | 1.4.0 |

**Planned Models:**
- CNN for skin condition classification
- U-Net for skin segmentation
- LSTM for time-series trend analysis
- Custom models for parameter detection

### Database
| Technology | Purpose | Version |
|-----------|---------|---------|
| MongoDB | Primary Database | 7.0 |
| MongoDB Atlas | Cloud Option | Latest |

**Collections:**
- users
- scans
- products
- medicines
- specialists

### DevOps
| Technology | Purpose | Version |
|-----------|---------|---------|
| Docker | Containerization | Latest |
| Docker Compose | Orchestration | Latest |
| Nginx | Web Server / Proxy | Alpine |

---

## 📁 Project Structure

```
Real-Time-Skin-Health-Digital-Twin/
│
├── 📄 README.md                    # Main documentation
├── 📄 QUICKSTART.md               # Quick start guide
├── 📄 .gitignore                  # Git ignore rules
├── 🐳 docker-compose.yml          # Docker orchestration
│
├── 🌐 web/                        # Web Application
│   ├── login.html                 # Login page
│   ├── dashboard.html             # Main dashboard
│   ├── css/
│   │   ├── style.css             # Global styles
│   │   └── dashboard.css         # Dashboard styles
│   └── js/
│       ├── login.js              # Login logic
│       ├── dashboard.js          # Dashboard logic
│       ├── charts.js             # Chart visualizations
│       └── scan3d.js             # 3D viewer (Three.js)
│
├── 📱 mobile/                     # React Native Mobile App
│   ├── App.js                    # Main app component
│   ├── package.json              # Dependencies
│   ├── src/
│   │   ├── screens/              # All screens
│   │   │   ├── LoginScreen.js
│   │   │   ├── DashboardScreen.js
│   │   │   ├── ScanScreen.js
│   │   │   ├── ProductsScreen.js
│   │   │   ├── SpecialistsScreen.js
│   │   │   └── ProfileScreen.js
│   │   └── context/
│   │       └── AuthContext.js    # Auth state management
│   ├── android/                  # Android native
│   └── ios/                      # iOS native
│
├── 🔧 backend/                    # FastAPI Backend
│   ├── app/
│   │   ├── main.py               # Main application
│   │   ├── core/
│   │   │   ├── config.py         # Configuration
│   │   │   ├── database.py       # MongoDB connection
│   │   │   └── security.py       # JWT & auth
│   │   ├── api/                  # API endpoints
│   │   │   ├── auth.py          # Authentication
│   │   │   ├── users.py         # User management
│   │   │   ├── scan.py          # Scan analysis
│   │   │   ├── products.py      # Products
│   │   │   ├── medicine.py      # Medicine
│   │   │   └── specialists.py   # Specialists
│   │   ├── schemas/
│   │   │   └── schemas.py       # Pydantic models
│   │   └── services/
│   │       └── ml_service.py    # ML/AI logic
│   ├── requirements.txt          # Python dependencies
│   ├── Dockerfile               # Docker image
│   └── .env.example             # Environment template
│
├── 🐳 docker/                     # Docker configs
│   └── nginx.conf               # Nginx configuration
│
└── 📚 docs/                       # Additional documentation
    └── (to be added)
```

---

## 🚀 Setup & Installation

Please refer to **[QUICKSTART.md](QUICKSTART.md)** for detailed setup instructions.

### Quick Docker Setup
```bash
# Navigate to project
cd "Real-Time Skin Health Digital Twin"

# Copy environment file
copy backend\.env.example backend\.env

# Start all services
docker-compose up -d

# Seed sample data
curl -X POST http://localhost:8000/api/products/seed
curl -X POST http://localhost:8000/api/medicine/seed
curl -X POST http://localhost:8000/api/specialists/seed

# Access the app
# Web: http://localhost:3000
# API: http://localhost:8000/docs
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:8000/api
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}

Response: 201 Created
{
  "access_token": "eyJ0eXAiOiJKV1...",
  "token_type": "bearer",
  "user": {
    "id": "...",
    "email": "john@example.com",
    "name": "John Doe",
    "created_at": "2026-02-02T..."
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}

Response: 200 OK
{
  "access_token": "eyJ0eXAiOiJKV1...",
  "token_type": "bearer",
  "user": {...}
}
```

### Scan Endpoints

#### Analyze Face Image
```http
POST /scan/analyze
Authorization: Bearer {token}
Content-Type: multipart/form-data

image: [file]

Response: 200 OK
{
  "id": "...",
  "user_id": "...",
  "image_url": "/uploads/...",
  "analysis": {
    "health_score": 87.0,
    "hydration": 72.0,
    "pore_quality": 65.0,
    "pigmentation": 80.0,
    "texture": 72.0,
    "elasticity": 70.0,
    "radiance": 78.0,
    "conditions": ["Mild Acne", "Sun Damage"]
  },
  "created_at": "2026-02-02T..."
}
```

#### Get Scan History
```http
GET /scan/history?limit=10&skip=0
Authorization: Bearer {token}

Response: 200 OK
[
  {
    "id": "...",
    "user_id": "...",
    "image_url": "/uploads/...",
    "analysis": {...},
    "created_at": "..."
  },
  ...
]
```

### Product Endpoints

#### Get Recommendations
```http
GET /products/recommendations?category=Serum
Authorization: Bearer {token}

Response: 200 OK
[
  {
    "id": "...",
    "name": "Niacinamide Serum 10%",
    "category": "Serum",
    "description": "...",
    "price": 15.99,
    "match_score": 92,
    "ingredients": [...],
    "concerns": ["Hyperpigmentation"]
  },
  ...
]
```

### Medicine Endpoints

#### Get Recommendations
```http
GET /medicine/recommendations
Authorization: Bearer {token}

Response: 200 OK
[
  {
    "id": "...",
    "name": "Tretinoin 0.025% Cream",
    "purpose": "...",
    "dosage": "...",
    "frequency": "Once daily at night",
    "duration": "8-12 weeks",
    "warnings": [...],
    "recommended_for": ["Mild Acne"]
  },
  ...
]
```

### Specialists Endpoints

#### Find Nearby Specialists
```http
GET /specialists/nearby?latitude=28.6139&longitude=77.2090&max_distance_km=10
Authorization: Bearer {token}

Response: 200 OK
[
  {
    "id": "...",
    "name": "Dr. Sarah Johnson",
    "specialty": "Board Certified Dermatologist",
    "rating": 4.8,
    "reviews_count": 156,
    "experience_years": 12,
    "address": "...",
    "phone": "...",
    "distance": 1.2
  },
  ...
]
```

**Full API Documentation**: http://localhost:8000/docs (Swagger UI)

---

## 💾 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  name: String,
  password: String (hashed),
  created_at: DateTime,
  updated_at: DateTime,
  skin_profile: Object,
  preferences: Object,
  latest_scan_id: String
}
```

### Scans Collection
```javascript
{
  _id: ObjectId,
  user_id: String,
  image_path: String,
  image_url: String,
  analysis: {
    health_score: Number,
    hydration: Number,
    pore_quality: Number,
    pigmentation: Number,
    texture: Number,
    elasticity: Number,
    radiance: Number,
    conditions: [String]
  },
  created_at: DateTime
}
```

### Products Collection
```javascript
{
  _id: ObjectId,
  name: String,
  category: String,
  description: String,
  price: Number,
  ingredients: [String],
  skin_types: [String],
  concerns: [String],
  benefits: [String],
  image_url: String
}
```

### Specialists Collection
```javascript
{
  _id: ObjectId,
  name: String,
  specialty: String,
  rating: Number,
  reviews_count: Number,
  experience_years: Number,
  address: String,
  phone: String,
  email: String,
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  }
}
```

**Indexes:**
- `users.email` (unique)
- `scans.user_id`, `scans.created_at`
- `specialists.location` (2dsphere for geospatial queries)

---

## 🧠 Machine Learning

### Current Implementation

The ML service (`backend/app/services/ml_service.py`) currently provides demo analysis with realistic randomization. In production, it would use trained models.

### Planned ML Pipeline

#### 1. **Face Detection & Preprocessing**
- MediaPipe for facial landmark detection
- Image normalization and augmentation
- Region of Interest (ROI) extraction

#### 2. **Skin Analysis Models**

**CNN for Classification**
- Input: 224x224 RGB images
- Architecture: ResNet50/EfficientNet
- Output: Multi-label classification
  - Acne severity
  - Sun damage level
  - Hydration state
  - Skin type

**U-Net for Segmentation**
- Input: 256x256 images
- Output: Segmentation masks for:
  - Pores
  - Dark spots
  - Wrinkles
  - Inflammation areas

**Parameter Detection**
- Hydration: Texture analysis
- Pore Quality: Counting & size measurement
- Pigmentation: Color histogram analysis
- Elasticity: Derived from wrinkle detection

#### 3. **Skin Tone Analysis**
- Color space conversion (RGB → LAB)
- Dominant color extraction
- Undertone classification
- Color theory for recommendations

#### 4. **Time-Series Analysis**
- LSTM for trend prediction
- Health score forecasting
- Treatment effectiveness tracking

### Training Data Requirements
- 10,000+ labeled face images
- Dermatologist-verified annotations
- Diverse skin types and conditions
- Before/after treatment pairs

### Model Deployment
- ONNX format for cross-platform compatibility
- TensorFlow Lite for mobile
- Model versioning and A/B testing
- Continuous learning pipeline

---

## 🚢 Deployment

### Docker Deployment (Recommended)

**Production Docker Compose:**
```yaml
# Use docker-compose.yml
docker-compose up -d

# For production, modify:
# - Set DEBUG=False
# - Use strong JWT_SECRET_KEY
# - Configure MongoDB replica set
# - Add SSL certificates
# - Set up monitoring
```

### Cloud Deployment Options

#### Option 1: AWS
- **Frontend**: S3 + CloudFront
- **Backend**: ECS Fargate or EC2
- **Database**: MongoDB Atlas
- **Storage**: S3 for images
- **Load Balancer**: ALB

#### Option 2: Google Cloud Platform
- **Frontend**: Firebase Hosting or Cloud Storage
- **Backend**: Cloud Run or GKE
- **Database**: MongoDB Atlas
- **Storage**: Cloud Storage

#### Option 3: Azure
- **Frontend**: Static Web Apps
- **Backend**: Container Instances or AKS
- **Database**: MongoDB Atlas
- **Storage**: Blob Storage

### Environment Variables (Production)
```env
# MongoDB
MONGODB_URL=mongodb+srv://user:password@cluster.mongodb.net
DATABASE_NAME=skin_health_prod

# Security
JWT_SECRET_KEY=<generate-strong-64+-char-key>
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# API
DEBUG=False
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com

# Storage
UPLOAD_DIR=/app/uploads
MODEL_PATH=/app/models

# External Services
GOOGLE_MAPS_API_KEY=<your-key>
```

### SSL/HTTPS Configuration

Add SSL certificates to Nginx:
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/ssl/certs/cert.pem;
    ssl_certificate_key /etc/ssl/private/key.pem;

    # ... rest of config
}
```

### Monitoring & Logging
- **Sentry** for error tracking
- **Prometheus** for metrics
- **Grafana** for visualization
- **ELK Stack** for log aggregation

---

## 🔮 Future Enhancements

### Short Term (1-3 months)
- [ ] Complete React Native mobile app
- [ ] Integrate real ML models
- [ ] Add real-time WebSocket updates
- [ ] Implement push notifications
- [ ] Add email verification
- [ ] Create admin dashboard

### Medium Term (3-6 months)
- [ ] Video consultation with dermatologists
- [ ] Treatment plan tracking
- [ ] Medication reminders
- [ ] Social features (progress sharing)
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] AI chatbot for skincare Q&A

### Long Term (6-12 months)
- [ ] AR try-on for makeup/products
- [ ] Integration with wearables
- [ ] Personalized skincare routines
- [ ] Subscription plans
- [ ] Marketplace for products
- [ ] Research collaboration platform
- [ ] Clinical trial matching
- [ ] Insurance integration

### Technical Improvements
- [ ] GraphQL API option
- [ ] Microservices architecture
- [ ] Redis caching layer
- [ ] CDN for static assets
- [ ] Progressive Web App (PWA)
- [ ] Offline mode
- [ ] End-to-end encryption
- [ ] Comprehensive test suite
- [ ] CI/CD pipeline
- [ ] Performance optimization
- [ ] Accessibility (WCAG 2.1)

---

## 📞 Support & Contributing

### Getting Help
- Check the documentation
- Review API docs at `/docs`
- Check logs: `docker-compose logs -f backend`
- Ensure all services are running: `docker-compose ps`

### Contributing
Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

### License
MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- Medical professionals for domain expertise
- Open-source community
- Research papers on dermatological AI
- Users who provide feedback

---

**Built with ❤️ for better skin health**

*Last updated: February 2, 2026*
