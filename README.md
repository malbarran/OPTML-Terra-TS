# OPTML Terra TypeScript Integration

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Terra API](https://img.shields.io/badge/Terra_API-4CAF50?style=for-the-badge&logo=terra&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-404D59?style=for-the-badge&logo=express&logoColor=white)

Complete TypeScript implementation of Terra API integration for fitness and health data aggregation with unified metrics schema.

## 🚀 Features

### ✅ **Backend TypeScript Integration**
- **Full TypeScript conversion** from JavaScript with comprehensive type safety
- **Terra API SDK integration** using official `terra-api` package
- **Unified metrics schema** supporting all major health data types
- **Webhook processing** with signature verification and data normalization
- **Historical data fetching** with date range filtering
- **Security features** including input validation and HMAC verification

### ✅ **Supported Health Metrics**
- **Activity**: Steps, distance, calories, active minutes, heart rate zones, METs
- **Sleep**: Total sleep, deep/REM/light phases, efficiency, timing
- **Heart**: HRV (RMSSD/SDNN), resting HR, average/max HR  
- **Readiness**: Readiness/recovery/strain/activity scores
- **Body**: Weight, temperature deviation, stress levels, body fat, BMR

### ✅ **Multi-Provider Support**
- **Oura Ring** - Sleep, readiness, activity, HRV
- **WHOOP** - Recovery, strain, sleep, heart rate  
- **Fitbit** - Activity, sleep, heart rate, weight
- **Garmin** - Activity, sleep, stress, body battery
- **Apple Health** - Comprehensive health data
- **Samsung Health** - Activity and health metrics
- **And more** - All Terra-supported providers

## 📁 Project Structure

```
├── backend/                    # TypeScript Express backend
│   ├── types.ts               # Comprehensive type definitions
│   ├── server.ts              # Main Express server
│   ├── dataStore.ts           # Data storage with type safety
│   ├── tsconfig.json          # TypeScript configuration
│   ├── utils/
│   │   └── terraDataNormalizer.ts  # Data normalization utilities
│   └── routes/
│       ├── auth.ts            # Terra authentication endpoints
│       ├── webhook.ts         # Webhook processing with verification
│       └── readings.ts        # Data retrieval endpoints
├── frontend/                  # Next.js React frontend
│   ├── pages/
│   │   ├── index.jsx          # Home page with Terra Connect
│   │   ├── dashboard.jsx      # Unified metrics dashboard
│   │   └── _app.jsx           # App configuration
│   ├── package.json           # Frontend dependencies
│   └── next.config.mjs        # Next.js configuration
├── .env                       # Terra API credentials
├── test_integration.js        # Comprehensive integration tests
├── DEPLOYMENT_INSTRUCTIONS.md # Setup guide
└── INTEGRATION_SUMMARY.md     # Technical documentation
```

## 🏃‍♂️ Quick Start

### Prerequisites
- Node.js 18+ (required for Terra SDK)
- npm or yarn package manager
- Terra API credentials (API key and Dev ID)

### Installation

```bash
# Clone the repository
git clone https://github.com/malbarran/OPTML-Terra-TS.git
cd OPTML-Terra-TS

# Backend setup
cd backend
npm install
npm run build

# Frontend setup  
cd ../frontend
npm install

# Environment setup (update .env with your credentials)
# TERRA_API_KEY=your_api_key
# TERRA_DEV_ID=your_dev_id
```

### Development Mode

```bash
# Terminal 1 - Backend (runs on http://localhost:4000)
cd backend
npm run dev

# Terminal 2 - Frontend (runs on http://localhost:3000)  
cd frontend
npm run dev
```

### Testing

```bash
# Run comprehensive integration tests
node test_integration.js
```

## 🔌 API Endpoints

### Authentication
- **GET** `/api/auth/connect-link?userId=:id` - Generate Terra Connect widget URL
- **POST** `/api/auth/deconnect` - Disconnect user from Terra

### Data Retrieval
- **GET** `/api/readings/:userId` - Get latest readings
- **GET** `/api/readings/:userId/history?start=YYYY-MM-DD&end=YYYY-MM-DD&types=daily,sleep,activity` - Historical data
- **GET** `/api/readings/:userId/local-history?start=YYYY-MM-DD&end=YYYY-MM-DD` - Local data range

### Webhooks
- **POST** `/api/terra/webhook` - Terra webhook endpoint with signature verification

### Testing
- **GET** `/api/readings/:userId/add-fake` - Add fake data for testing

## 🧪 Integration Testing

The project includes comprehensive integration tests covering:

- ✅ Backend health and TypeScript compilation
- ✅ Data storage and retrieval with type safety  
- ✅ Webhook processing and data normalization
- ✅ Historical data fetching from Terra API
- ✅ Security features and error handling

```bash
# Expected test output
🧪 Testing Terra API Integration
================================

1. Testing backend health...
✅ Backend is healthy: OPTML Terra MVP backend running

2. Adding fake reading data...
✅ Fake data added successfully

3. Retrieving user readings...
✅ Retrieved 1 readings
   📊 Sample metrics:
      - Steps: 8,432
      - Calories: 2,150  
      - Resting HR: 52 bpm
      - HRV: 95 ms
      - Sleep: 7.5 hours
      - Readiness: 85/100
```

## 🔧 Configuration

### Environment Variables
```bash
# Required Terra API credentials
TERRA_API_KEY=your_terra_api_key
TERRA_DEV_ID=your_terra_dev_id

# Optional webhook security
TERRA_WEBHOOK_SECRET=your_webhook_secret

# Optional redirect URLs
TERRA_SUCCESS_URL=http://localhost:3000/success
TERRA_FAILURE_URL=http://localhost:3000/error
```

### TypeScript Configuration
The project uses strict TypeScript configuration with:
- Full type checking enabled
- ES2020 target for modern features
- CommonJS modules for Node.js compatibility
- Source maps for debugging
- Declaration files for library usage

## 🏗️ Architecture

### Data Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend  
    participant Backend
    participant Terra

    User->>Frontend: Connect wearable device
    Frontend->>Backend: GET /api/auth/connect-link
    Backend->>Terra: generatewidgetsession()
    Terra-->>Backend: Widget session URL
    Backend-->>Frontend: Connect URL
    Frontend->>User: Redirect to Terra Connect
    User->>Terra: Authenticate with provider
    Terra-->>Backend: Webhook with health data
    Backend->>Backend: Normalize & store metrics
    Frontend->>Backend: GET /api/readings/:userId
    Backend-->>Frontend: Unified metrics
    Frontend->>User: Display health dashboard
```

### Type Safety
- **Comprehensive interfaces** for all Terra data types
- **Unified metrics schema** for consistent data structure  
- **Provider-agnostic normalization** handling differences between devices
- **Runtime validation** with TypeScript guards
- **API response typing** for better developer experience

## 📊 Dashboard Features

The frontend dashboard displays:

- **Activity Metrics**: Steps, distance, calories burned
- **Heart Health**: Resting HR, HRV (RMSSD), heart rate zones
- **Sleep Analysis**: Duration, sleep phases, efficiency scores
- **Recovery Metrics**: Readiness scores, recovery indicators
- **Body Metrics**: Weight, BMR, stress levels

## 🔒 Security

- **Webhook signature verification** using HMAC-SHA256
- **Input validation and sanitization** on all endpoints
- **Environment variable protection** for sensitive credentials
- **Error handling** without information disclosure
- **Rate limiting ready** (extensible architecture)

## 📚 Documentation

- **[DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md)** - Complete setup guide
- **[INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)** - Technical implementation details
- **Type definitions** - Comprehensive TypeScript interfaces in `backend/types.ts`
- **Inline documentation** - JSDoc comments throughout codebase

## 🚀 Production Deployment

### Build Commands
```bash
# Backend
cd backend
npm run build     # Compile TypeScript to dist/
npm start         # Run compiled JavaScript

# Frontend  
cd frontend
npm run build     # Next.js production build
npm start         # Serve production build
```

### Environment Setup
1. Update `.env` with production Terra credentials
2. Configure webhook URLs for your domain
3. Set up SSL certificates for HTTPS
4. Configure reverse proxy (nginx/Apache) if needed
5. Set up monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is part of the OPTML MVP and follows the same licensing terms.

## 🆘 Support

For technical support or questions about the Terra integration:

1. Check the **[INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)** for implementation details
2. Run the integration tests: `node test_integration.js`
3. Review Terra API documentation: [https://docs.tryterra.co](https://docs.tryterra.co)
4. Open an issue for bugs or feature requests

---

**Built with ❤️ for seamless health data integration** 🏃‍♀️📊💪