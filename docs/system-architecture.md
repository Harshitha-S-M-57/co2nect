**System Architecture**

Overview
--------

This document describes the CO2NECT system architecture: how the React frontend, Express backend, Flask ML service, and MySQL database interact. The architecture focuses on runtime interactions, data flow, and deployment ports.

Components
----------

- Frontend: React (Vite) — serves the SPA, handles UI, calls backend API for data and actions. Port 5173 (dev).
- Backend API: Node.js + Express — provides REST endpoints, session auth, file uploads, and proxies or aggregates ML results. Port 4000.
- AI Service: Flask — ML model service for growth predictions. Port 5000.
- Database: MySQL — persistent storage for users, growth records, products, and transactions. Port 3306.
- Static Storage: `static/` and `uploads/` — product images and uploaded files served by Express static middleware.

Key Interactions
----------------

- User (browser) -> Frontend: UI interactions, forms, dashboards.
- Frontend -> Backend: REST calls to `/api/*` endpoints (auth, CRUD, marketplace, storefront, uploads).
- Backend -> Database: SQL queries via `mysql2` pool (`backend/src/db.js`).
- Backend -> AI Service: backend either proxies ML requests to `http://localhost:5000/predict/growth` or the frontend may call AI service directly in some flows; canonical path is backend -> AI.
- AI Service -> Model Artifacts: loads model from local `algaemodel.pkl` or trains from `algeas.csv` if missing.

Ports and Defaults
------------------

- Frontend: 5173 (Vite dev)
- Backend: 4000
- AI Service: 5000
- MySQL: 3306

Deployment Patterns
-------------------

- Local dev: start MySQL locally, run AI Flask service, run backend, then run frontend.
- Production: recommended options
  - Option A: Docker Compose with separate containers for `frontend`, `backend`, `ai-service`, and `mysql`.
  - Option B: Host frontend as static build behind a CDN; backend and ai-service as separate API services (e.g., Node + Gunicorn/Flask behind Nginx), MySQL on managed RDS.

Mermaid Architecture Diagram
----------------------------

```mermaid
graph TD
  Browser[Browser / React SPA]
  Browser -->|REST / Web requests| Frontend[Frontend (Vite + React)]
  Frontend -->|XHR / fetch / api.*| Backend[Backend (Node + Express)\nPort:4000]
  Backend -->|SQL queries| MySQL[(MySQL)\nPort:3306]
  Backend -->|POST /predict/growth| AI[AI Service (Flask)\nPort:5000]
  AI -->|loads model from| Model[(algaemodel.pkl / algeas.csv)]
  Backend -->|serves files| Static[Static: /uploads, /static]
  note right of Backend: Session auth, uploads, product APIs, sale-chain
  subgraph Deployment
    Frontend
    Backend
    AI
    MySQL
  end

  style Browser fill:#f8fafc,stroke:#c7f0db
  style Frontend fill:#ecfdf5,stroke:#9ae6b4
  style Backend fill:#f0f9ff,stroke:#7dd3fc
  style AI fill:#fff7ed,stroke:#ffedd5
  style MySQL fill:#fef2f2,stroke:#fecaca
```

Notes
-----

- The backend currently implements session-based auth and stores session data server-side (see `express-session` in `backend/src/server.js`).
- The AI service is designed to be resilient: it attempts to load an existing model artifact and falls back to training from CSV if necessary (`ai-service/app.py`).
- For production, secure sessions (HTTPS), environment-provided secrets, and a managed database are recommended.

Files of interest
-----------------

- [backend/src/server.js](backend/src/server.js)
- [backend/src/db.js](backend/src/db.js)
- [ai-service/app.py](ai-service/app.py)
- [frontend/src/App.jsx](frontend/src/App.jsx)
- [db/co2.sql](db/co2.sql)

Next steps
----------

- Export this Mermaid diagram to PNG/SVG for inclusion in docs or README if needed.
- Optionally add a `docker-compose.yml` to orchestrate the four services.
