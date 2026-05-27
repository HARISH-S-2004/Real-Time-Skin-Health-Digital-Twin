# 🔗 Mobile App Connected to Backend!

## ✅ What's Connected:

Your mobile app now shares the **same database** as your web app!

### Features:
- ✅ **Real authentication** - Login with web app credentials
- ✅ **Shared user data** - Same users across web and mobile
- ✅ **Token-based auth** - Secure JWT tokens
- ✅ **Persistent login** - Stays logged in using AsyncStorage
- ✅ **User profile** - Shows name, email, phone from database

---

## 📱 How to Use:

### 1. Start Your Backend (if not running):
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Update API URL in Mobile App:

**Open:** `mobile_new/App.js`

**Find line 15:**
```javascript
const API_URL = 'http://10.10.68.155:8000/api';
```

**Update with YOUR computer's IP:**
```javascript
const API_URL = 'http://YOUR_IP_HERE:8000/api';
```

**To find your IP:**
- Windows: Run `ipconfig` → Look for "IPv4 Address"
- Mac/Linux: Run `ifconfig` → Look for "inet"

### 3. Login with Web Credentials:

Use the **same email and password** you use on the web app!

Example:
- Email: `test@example.com`
- Password: `password123`

---

## 🔄 Data Synchronization:

### What's Shared:
- ✅ **User accounts** - Same login across web & mobile
- ✅ **User profiles** - Name, email, phone, avatar
- ✅ **Authentication** - Same JWT tokens
- ✅ **Database** - MongoDB shared between platforms

### What Happens:
1. **Login on mobile** → Uses backend API
2. **Token saved** → Stored in AsyncStorage
3. **User data fetched** → From MongoDB
4. **Stays logged in** → Until you logout

---

## 🎯 API Endpoints Used:

### Authentication:
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user

### User Data:
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile

---

## 🔧 Current Setup:

**Backend URL:** `http://10.10.68.155:8000/api`
**Database:** MongoDB (shared with web)
**Auth Method:** JWT tokens
**Storage:** AsyncStorage (mobile)

---

## ⚠️ Important Notes:

### Network Requirements:
- ✅ Phone and computer must be on **same WiFi**
- ✅ Backend must be **running** on port 8000
- ✅ Firewall must **allow** port 8000

### If Login Fails:
1. **Check backend is running**
2. **Verify IP address** in App.js
3. **Ensure same WiFi** network
4. **Check firewall** settings

---

## 🚀 Next Steps:

### To Add More Features:
1. **Scan History** - Fetch from `/api/scans`
2. **Product Recommendations** - Fetch from `/api/products`
3. **Skin Analysis** - Upload images to `/api/analyze`
4. **Profile Updates** - Use `/api/users/me` PUT endpoint

---

## 📝 Example Usage:

### 1. Login:
```
Email: test@example.com
Password: password123
```

### 2. After Login:
- See your name and email from database
- Token saved automatically
- Stays logged in on app restart

### 3. Logout:
- Tap logout icon (top right)
- Token removed
- Returns to login screen

---

## ✅ Success!

Your mobile app is now **fully connected** to your backend!

**Same users, same data, same authentication!** 🎉
