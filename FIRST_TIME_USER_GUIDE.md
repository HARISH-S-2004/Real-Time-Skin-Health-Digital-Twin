# 🚀 Getting Started - First Time User Guide

## Welcome to Skin Health Digital Twin!

This guide will help you get started with your first login.

---

## ⚠️ Important: No Pre-existing Accounts

**This application does NOT have default login credentials.** You must create your own account first.

---

## 📝 Step-by-Step: Create Your Account

### 1. Access the Application
Once Docker services are running, open your browser to:
```
http://localhost:3000
```

### 2. Register a New Account

You'll see the login page with two tabs: **Login** and **Register**

1. Click the **"Register"** tab
2. Fill in the registration form:
   ```
   Full Name:    [Your name here]
   Email:        [Your email here]
   Password:     [Choose a strong password, minimum 6 characters]
   ```

### 3. Example Registration

```
Full Name:    Haris Khan
Email:        haris@example.com
Password:     MySecure123!
```

### 4. Click "Create Account"

- Your account will be created in MongoDB
- You'll receive a JWT authentication token
- You'll be automatically logged in
- The dashboard will open

### 5. Login Next Time

For future logins, use the **"Login"** tab with:
```
Email:        [Your registered email]
Password:     [Your password]
```

---

## 🧪 Quick Test Account

Want to test quickly? Use these credentials when registering:

```
Name:         Test User
Email:        test@skinhealth.com
Password:     test1234
```

Then login with:
```
Email:        test@skinhealth.com
Password:     test1234
```

---

## ✨ After Login - What to Do

Once logged in, you'll see the dashboard with several sections:

### 1. **Overview** 📊
- View your skin health score
- See statistics and recent activity

### 2. **3D Face Scan** 📸
- Upload a face photo
- Click "Analyze in 3D"
- View your skin analysis results

### 3. **Product Match** 🧴
- Browse recommended skincare products
- Filter by category
- See match percentages based on your skin

### 4. **Medicine Guide** 💊
- Get personalized medicine recommendations
- View dosage and warnings
- Based on your skin conditions

### 5. **Color Suggestions** 🎨
- Discover perfect dress colors for your skin tone
- See undertone analysis

### 6. **Find Specialists** 🗺️
- Locate nearby dermatologists
- View on interactive map
- See ratings and contact info

### 7. **History** 📜
- Track your skin health progress
- View past scans
- Compare improvements

---

## 🔐 Security Features

- ✅ **Passwords are hashed** (bcrypt - industry standard)
- ✅ **JWT tokens** for secure authentication
- ✅ **Session management** with token expiration
- ✅ **CORS protection** enabled
- ✅ **Input validation** on all forms

---

## 🆘 Troubleshooting

### "Cannot connect to server"
- Ensure Docker containers are running: `docker-compose ps`
- Check backend is on port 8000: http://localhost:8000/health
- Restart services: `docker-compose restart`

### "Email already registered"
- You've already created an account with this email
- Use the **Login** tab instead
- Or register with a different email

### "Invalid credentials"
- Check your email and password are correct
- Passwords are case-sensitive
- Use the "Forgot Password?" link (if implemented)

### "Upload failed"
- Check image file size (< 10MB recommended)
- Supported formats: JPG, PNG
- Ensure backend has write permissions to uploads folder

---

## 📞 Need Help?

1. **Check API Status**: http://localhost:8000/health
2. **View API Docs**: http://localhost:8000/docs
3. **Check Logs**: `docker-compose logs -f backend`
4. **MongoDB**: Accessible at localhost:27017

---

## 🎯 Quick Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart backend
docker-compose restart backend

# Check status
docker-compose ps

# Seed sample data
curl -X POST http://localhost:8000/api/products/seed
curl -X POST http://localhost:8000/api/medicine/seed
curl -X POST http://localhost:8000/api/specialists/seed
```

---

## 🎉 You're All Set!

Once services are running:

1. ✅ Open http://localhost:3000
2. ✅ Click "Register" tab
3. ✅ Fill in your details
4. ✅ Create account
5. ✅ Start analyzing your skin health!

---

**Enjoy your AI-powered skin health journey!** 🚀✨
