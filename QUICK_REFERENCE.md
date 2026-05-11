# CO2NECT - Quick Reference

## 🚀 Start the Project

**Terminal 1: Start MySQL**
```bash
mysql -u root -p < db/co2.sql
```

**Terminal 2: Start AI Service**
```bash
cd ai-service
pip install -r requirements.txt
python app.py
```

**Terminal 3: Start Backend**
```bash
cd backend
npm install
npm start
```

**Terminal 4: Start Frontend**
```bash
cd frontend
npm install
npm run dev
```

Then open: **http://localhost:5173**

## 🔐 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Farmer | raita@gmail.com | 123 |
| Industrial | mindset@gmail.com | 123456 |
| Consumer | customer@gmail.com | 123 |

## 📍 Service URLs

| Service | Port |
|---------|------|
| Frontend | 5173 |
| Backend API | 4000 |
| AI Service | 5000 |
| MySQL | 3306 |

## 🛠️ Development Commands

### Backend
```bash
cd backend
npm install        # First time only
npm start          # Run server on port 4000
```

### Frontend
```bash
cd frontend
npm install        # First time only
npm run dev        # Dev server on port 5173 with hot reload
```

### AI Service
```bash
cd ai-service
pip install -r requirements.txt  # First time only
python app.py                    # Run service on port 5000
```

### Database
```bash
# Initial setup
mysql -u root -p < db/co2.sql

# Login to MySQL
mysql -u root -p
```

## 📝 API Routes Summary

**Authentication**
- `POST /api/auth/:role/login`
- `POST /api/auth/:role/signup`
- `POST /api/logout`
- `GET /api/me`

**Farmer Routes**
- `GET /api/farmer/dashboard`
- `GET /api/farmer/profile`
- `PUT /api/farmer/profile`
- `POST /api/farmer/growth`
- `GET /api/farmer/products`
- `POST /api/farmer/products`
- `DELETE /api/farmer/products/:id`

**Industrial Routes**
- `GET /api/industrial/dashboard`
- `GET /api/industrial/profile`
- `PUT /api/industrial/profile`
- `GET /api/industrial/marketplace`
- `POST /api/industrial/pay/:id`
- `GET /api/industrial/transactions`

**Consumer Routes**
- `GET /api/customer/profile`
- `PUT /api/customer/profile`
- `GET /api/customer/products`
- `GET /api/customer/cart`
- `POST /api/customer/cart/:id`
- `DELETE /api/customer/cart/:id`
- `POST /api/customer/checkout`

**AI Service**
- `POST /api/ai/predict-growth`
- `GET /api/ai/health`

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port already in use | Change port in server config files |
| Frontend won't load | Check if all services are running |
| API returns 401 | Clear browser cookies, logout, and login again |
| Database error | Check MySQL is running: `mysql -u root -p` |
| Model not found | Place model in `docs/model_artifacts/` or ensure `algaemodel.pkl` exists |
| Connection refused | Ensure all services started in order: MySQL → AI → Backend → Frontend |

## 📚 Key Files

| Path | Purpose |
|------|---------|
| `backend/src/server.js` | Express REST API (30+ routes) |
| `frontend/src/App.jsx` | React SPA (all pages & routing) |
| `ai-service/app.py` | Flask ML prediction service |
| `db/co2.sql` | MySQL schema and seed data |

## 📊 Tech Stack

- **Frontend:** React.js + Tailwind CSS + Vite
- **Backend:** Node.js + Express.js
- **Database:** MySQL 5.7
- **AI/ML:** Flask + Python

## 🎯 Next Steps

1. Install prerequisites (Node.js, Python, MySQL)
2. Start all services (see above)
3. Open http://localhost:5173 in browser
4. Login with test credentials
5. Test all workflows

---

**Status:** ✅ Complete and ready to run
