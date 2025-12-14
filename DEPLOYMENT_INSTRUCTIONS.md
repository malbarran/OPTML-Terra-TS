# OPTML Terra Integration - Deployment Instructions

## 📦 Package Contents

This deployment package contains the complete TypeScript Terra API integration:

```
optml-terra-integration.tar.gz
├── backend/                    # TypeScript backend
│   ├── types.ts               # Type definitions
│   ├── server.ts              # Main server
│   ├── dataStore.ts           # Data storage
│   ├── tsconfig.json          # TypeScript config
│   ├── package.json           # Dependencies & scripts
│   ├── utils/
│   │   └── terraDataNormalizer.ts
│   └── routes/
│       ├── auth.ts            # Terra authentication
│       ├── webhook.ts         # Webhook processing
│       └── readings.ts        # Data endpoints
├── frontend/                  # Updated Next.js frontend
│   ├── pages/
│   │   ├── index.jsx          # Home page with connect
│   │   ├── dashboard.jsx      # Metrics dashboard
│   │   └── _app.jsx           # App wrapper
│   ├── package.json           # Dependencies
│   └── next.config.mjs        # Next.js config
├── .env                       # Environment variables
├── test_integration.js        # Integration tests
└── INTEGRATION_SUMMARY.md     # Technical documentation
```

## 🚀 Installation Steps

### 1. Extract Package
```bash
# Extract to your local OPTML MVP directory
cd "C:\Users\User\Desktop\OPTML MVP"
tar -xzf optml-terra-integration.tar.gz
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run build        # Compile TypeScript
```

### 3. Frontend Setup  
```bash
cd ../frontend
npm install
```

### 4. Environment Configuration
```bash
# The .env file is included with your Terra credentials
# Verify/update these values if needed:
TERRA_API_KEY=XzPEALT7m_1lfTpk8iwZc50wnAojSFG8
TERRA_DEV_ID=optmlperformance-testing-Zb9M3AeeR1

# Optional: Add these for production
TERRA_WEBHOOK_SECRET=your_webhook_secret
TERRA_SUCCESS_URL=http://localhost:3000/success
TERRA_FAILURE_URL=http://localhost:3000/error
```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
# Terminal 1 - Backend
cd backend
npm run dev          # Runs on http://localhost:4000

# Terminal 2 - Frontend  
cd frontend
npm run dev          # Runs on http://localhost:3000
```

### Production Mode
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm start
```

## 🧪 Testing the Integration

Run the comprehensive integration tests:
```bash
node test_integration.js
```

Expected output:
- ✅ Backend health check
- ✅ Data storage/retrieval  
- ✅ Webhook processing
- ✅ Historical data endpoints
- ⚠️ Terra connect link (may fail with test credentials)

## 🔧 Key Features Implemented

### New API Endpoints
- `GET /api/auth/connect-link?userId=:id` - Terra Connect widget
- `POST /api/auth/deconnect` - Disconnect user
- `GET /api/readings/:userId` - Latest readings
- `GET /api/readings/:userId/history` - Historical data from Terra
- `POST /api/terra/webhook` - Terra webhook processor

### Frontend Updates
- Updated API URLs for local development
- Enhanced dashboard with unified metrics display
- Support for all Terra data types

### TypeScript Benefits
- Full type safety and IntelliSense
- Improved code maintainability
- Better error catching at compile time
- Comprehensive type definitions for Terra data

## 📋 Migration from JavaScript

If you have existing JavaScript backend files, this package completely replaces them with TypeScript versions. The key changes:

1. **File Extensions**: `.js` → `.ts`
2. **Imports**: `require()` → `import/export`
3. **Type Safety**: Added interfaces and type annotations
4. **Terra SDK**: Replaced axios calls with official Terra client
5. **Data Normalization**: Unified schema for all providers

## 🔍 Troubleshooting

### Common Issues
1. **Port Conflicts**: Ensure ports 3000 and 4000 are available
2. **Node Version**: Requires Node.js 18+ for Terra SDK
3. **Dependencies**: Run `npm install` in both directories
4. **TypeScript Errors**: Run `npm run build` to check compilation

### API Testing
Use the included test script to verify everything works:
```bash
# Test individual endpoints
curl http://localhost:4000/
curl http://localhost:4000/api/readings/test-user/add-fake
curl http://localhost:4000/api/readings/test-user
```

## 📞 Support

All features are documented in `INTEGRATION_SUMMARY.md`. The implementation includes:
- Comprehensive error handling
- Security features (webhook verification)  
- Extensible architecture for additional providers
- Production-ready TypeScript codebase

---

**Ready to deploy!** Your local OPTML MVP will now have full Terra API integration with TypeScript. 🎉