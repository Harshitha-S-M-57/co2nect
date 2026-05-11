# CO2NECT - Full Stack Project ✅

A complete algae growth monitoring and carbon credit platform with modern web technologies.

## ✅ Tech Stack

- **Frontend:** React.js + Tailwind CSS + Vite
- **Backend:** Node.js/Express.js + MySQL
- **AI/ML:** Flask model service (using algae_model_pipeline)
- **Database:** MySQL

## 📁 Project Structure

```
algae/
├── backend/                 # Express REST API
│   ├── src/
│   │   ├── db.js           # MySQL connection pool
│   │   └── server.js       # Express server (30+ routes)
│   ├── package.json        # Dependencies
│   └── .gitignore
├── frontend/               # React + Tailwind app
│   ├── src/
│   │   ├── App.jsx         # All routes & pages
│   │   ├── api.js          # REST client
│   │   ├── main.jsx        # React entry
│   │   └── styles/         # Tailwind CSS
│   ├── index.html          # HTML template
│   ├── vite.config.js      # Vite + dev proxy
│   ├── tailwind.config.js  # Tailwind theme
│   ├── package.json        # Dependencies
│   └── .gitignore
├── ai-service/             # Flask ML service
│   ├── app.py              # Flask server
│   ├── requirements.txt    # Python deps
│   └── .gitignore
├── db/
│   └── co2.sql            # MySQL schema + seed data
├── docs/                   # Documentation & model artifacts
├── static/
│   └── products/          # Product images
├── algae_model_pipeline.ipynb  # ML model training
├── algaemodel.pkl         # Pre-trained model (fallback)
└── algeas.csv            # Training dataset
```

## 🚀 Quick Start

1. **Start MySQL** and import schema:
   ```bash
   mysql -u root -p < db/co2.sql
   ```

2. **Start AI service:**
   ```bash
   cd ai-service
   pip install -r requirements.txt
   python app.py
   ```

3. **Start backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```

4. **Start frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Then open: **http://localhost:5173**

## 🔐 Test Credentials

All pre-seeded in the database:

| Role | Email | Password |
|------|-------|----------|
| Farmer | raita@gmail.com | 123 |
| Industrial | mindset@gmail.com | 123456 |
| Consumer | customer@gmail.com | 123 |

## 📊 Complete Feature List

### Farmer Portal
- ✅ Live algae growth monitoring with ML predictions
- ✅ Carbon credit marketplace (seller)
- ✅ Algae product catalog management
- ✅ Profile management
- ✅ Growth data history & audit trail

### Industrial Buyer Portal
- ✅ Browse verified carbon credits (city-matched)
- ✅ Purchase credits with transaction tracking
- ✅ Complete purchase history
- ✅ Profile management

### Consumer/Customer Portal
- ✅ Browse algae products
- ✅ Shopping cart
- ✅ Secure checkout
- ✅ Order history & tracking
- ✅ Profile management

### Backend API
- ✅ 30+ REST endpoints
- ✅ Role-based access control
- ✅ Session authentication
- ✅ File uploads (product images)
- ✅ MySQL integration
- ✅ AI model proxying
- ✅ CORS & security headers

### AI/ML Service
- ✅ Algae growth prediction
- ✅ Model loading from pipeline
- ✅ REST API integration
- ✅ Health checks

## 🛑 What Was Removed

❌ Legacy Flask/Jinja2 templates (`templates/` folder)
❌ Old Flask static assets (`static/css`, `static/js`)
❌ Legacy Flask monolith (`app.py`)
❌ Hardcoded database credentials
❌ Docker and deployment configurations

## ✅ What Was Preserved

✅ MySQL database schema (`db/co2.sql`)
✅ ML training notebooks
✅ Training dataset (`algeas.csv`)
✅ Pre-trained model (`algaemodel.pkl`)
✅ Product images (`static/products/`)
✅ Git history (`.git/`)

## 🔌 API Endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/:role/login` | ❌ | Login |
| POST | `/api/auth/:role/signup` | ❌ | Register |
| GET | `/api/me` | ✅ | Current user |
| GET | `/api/farmer/dashboard` | ✅ | Farmer dashboard |
| GET | `/api/industrial/marketplace` | ✅ | Carbon credits |
| GET | `/api/customer/products` | ✅ | Shop products |
| POST | `/api/ai/predict-growth` | ❌ | ML prediction |
| ... | ... | ... | +23 more endpoints |

## 📦 Service Ports

| Service | Port |
|---------|------|
| Frontend (React) | 5173 |
| Backend (API) | 4000 |
| AI Service | 5000 |
| MySQL | 3306 |

## 🌐 Frontend Features

- **Glassmorphism UI** matching the provided screenshots
- **Responsive design** (mobile, tablet, desktop)
- **Role-based routing** (farmer, industrial, consumer)
- **Real-time validation**
- **Error handling & user feedback**
- **Modern React patterns** (hooks, context, routing)

## 📚 Documentation

- **backend/package.json** - Backend dependencies
- **frontend/package.json** - Frontend dependencies  
- **ai-service/requirements.txt** - Python dependencies
- **db/co2.sql** - Database schema and seed data

## ✅ Quick Setup Guide

1. **Install MySQL** (if not already installed)
2. **Install Node.js** (for backend and frontend)
3. **Install Python** (for AI service)
4. **Follow Quick Start section above**

## 🎯 Architecture

```
┌─────────────────────────┐
│   React Frontend        │
│   (Tailwind CSS)        │
│   Port: 5173            │
└────────────┬────────────┘
             │
   ┌─────────┴──────────┐
   │                    │
┌──▼──────┐      ┌──────▼──┐
│ Backend │      │ AI Svc  │
│ Express │      │ Flask   │
│ Port 400│      │ Port 500│
└──┬──────┘      └─────────┘
   │
   │ (MySQL)
   └──────────────────┐
                      │
              ┌───────▼──────┐
              │    MySQL     │
              │   Port 3306  │
              └──────────────┘
```

## 🛠️ Customization

- Update colors in `frontend/tailwind.config.js`
- Add API routes in `backend/src/server.js`
- Modify ML model in `ai-service/app.py`
- Update database schema in `db/co2.sql`

---

**Tech Stack:** React.js • Node.js • Flask • MySQL
**Frontend:** Vite • Tailwind CSS • React Router
**Backend:** Express.js • MySQL2 • Session Auth
**Status:** ✅ Complete and ready to run


