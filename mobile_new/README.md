# Skin Health Digital Twin - Mobile App

A React Native mobile application built with Expo for tracking skin health.

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- Expo Go app on your phone (iOS or Android)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Scan the QR code with:
   - **iOS**: Camera app → Open in Expo Go
   - **Android**: Expo Go app → Scan QR code

## 📱 Features

- ✅ Beautiful dark theme UI
- ✅ User authentication (Login/Register)
- ✅ Dashboard with skin health metrics
- ✅ Scan history tracking
- ✅ Product recommendations
- ✅ User profile management

## 🛠️ Tech Stack

- **React Native** with **Expo SDK 54**
- **React Navigation** (Stack + Bottom Tabs)
- **@expo/vector-icons** for icons
- **expo-linear-gradient** for gradients
- **AsyncStorage** for local storage
- **Native Fetch API** for backend communication

## 🌐 Backend Configuration

Update the API URL in `src/context/AuthContext.js`:

```javascript
const API_URL = 'http://YOUR_IP_ADDRESS:8000/api';
```

For Android Emulator use: `http://10.0.2.2:8000/api`

## 📝 Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS simulator (Mac only)
- `npm run web` - Run in web browser

## 📦 Compatible with

- Expo Go 54.0.6
- Expo SDK ~54.0.0
- React Native 0.81.5

## 🎨 Screens

1. **LoginScreen** - User authentication
2. **RegisterScreen** - New user registration
3. **DashboardScreen** - Main dashboard with metrics
4. **ScanScreen** - Skin analysis and history
5. **ProductsScreen** - Personalized recommendations
6. **ProfileScreen** - User profile and settings

## 📄 License

MIT
