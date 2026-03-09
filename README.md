# Stock ERP Mobile App

React Native (Expo) mobile application for the Stock IN/OUT ERP system.

## Tech Stack

- **Expo** ~50.0 + React Native
- **TypeScript**
- **React Navigation** (Bottom Tabs + Native Stack)
- **Zustand** for state management
- **Axios** for API calls
- **Expo SecureStore** for token storage
- **React Native Toast Message** for notifications

## Project Structure

```
mobile/
├── App.tsx                    # Entry point
├── src/
│   ├── config/env.ts          # API base URL config
│   ├── types/index.ts         # TypeScript types
│   ├── theme/index.ts         # Colors, spacing, typography
│   ├── services/              # API service layer
│   │   ├── api.ts             # Axios instance with interceptors
│   │   ├── authService.ts
│   │   ├── stockService.ts
│   │   ├── orderService.ts
│   │   ├── reportService.ts
│   │   └── userService.ts
│   ├── store/
│   │   └── authStore.ts       # Zustand auth store
│   ├── utils/
│   │   ├── currency.ts        # INR formatting
│   │   └── helpers.ts         # Date, status helpers
│   ├── components/            # Shared components
│   │   ├── LoadingScreen.tsx
│   │   ├── EmptyState.tsx
│   │   └── StatusBadge.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx   # Tab + Stack navigation
│   └── screens/
│       ├── auth/LoginScreen.tsx
│       ├── dashboard/DashboardScreen.tsx
│       ├── stock/
│       │   ├── StockListScreen.tsx
│       │   ├── StockDetailScreen.tsx
│       │   ├── StockFormScreen.tsx
│       │   ├── StockInScreen.tsx
│       │   └── StockTransactionsScreen.tsx
│       ├── orders/
│       │   ├── OrderListScreen.tsx
│       │   ├── OrderDetailScreen.tsx
│       │   └── OrderFormScreen.tsx
│       ├── reports/ReportsScreen.tsx
│       ├── users/
│       │   ├── UserListScreen.tsx
│       │   └── UserFormScreen.tsx
│       └── more/MoreScreen.tsx
```

## Setup

### 1. Install dependencies

```bash
cd mobile
npm install
```

### 2. Configure API URL

Edit `src/config/env.ts` and set your backend URL:

```ts
// Local dev - use your machine's IP address (NOT localhost)
export const API_BASE_URL = 'http://192.168.1.100:5000/api';

// Production
export const API_BASE_URL = 'https://your-backend.up.railway.app/api';
```

> **Important**: On mobile devices, `localhost` refers to the device itself, not your dev machine. Use your machine's local IP address for development.

### 3. Add placeholder assets

Place the following files in the `assets/` folder:
- `icon.png` (1024x1024)
- `splash.png` (1284x2778)
- `adaptive-icon.png` (1024x1024)
- `favicon.png` (48x48)

### 4. Start the app

```bash
npx expo start
```

Then scan the QR code with:
- **Android**: Expo Go app
- **iOS**: Camera app → opens in Expo Go

## Features

- **Authentication**: JWT login with secure token storage and auto-refresh
- **Dashboard**: Key metrics, order summary, top brands
- **Stock Management**: List, detail, create/edit, stock IN, transactions
- **Order Management**: List, detail, create/edit, complete, cancel
- **Reports**: Stock & order summaries, PDF download/share
- **User Management** (Admin): Create, edit, activate/deactivate users
- **Role-based Access**: Admin, Operator, Viewer with screen-level guards
- **Pull to Refresh**: All list screens support pull-to-refresh
- **Infinite Scroll**: Paginated lists with load-more
- **Toast Notifications**: Success/error feedback
- **Currency**: Indian Rupee (₹) formatting throughout

## Backend Requirements

The app connects to the existing Node.js + Express + MongoDB backend. Ensure:
- Backend is running and accessible from the mobile device
- CORS is configured to allow requests from the mobile app
- JWT authentication endpoints are working

## Building for Production

```bash
# Android
npx expo build:android

# iOS
npx expo build:ios

# Or use EAS Build
npx eas build --platform android
npx eas build --platform ios
```
