# AI Phishing and Detection Platform (Multi-Agent System)

This repository contains the full-stack codebase for the **AI Phishing and Detection Platform**, powered by a Multi-Agent AI system composed of 15 specialized agents.

---

## 🏗️ System Architecture

```
                       ┌─────────────────────────────────────────────────────────┐
                       │                    REACT.JS FRONTEND                      │
                       │  Dashboard | URL/Message Input | Risk Report | Alerts     │
                       └───────────────────────┬─────────────────────────────────┘
                                               │ REST API / WebSocket
                       ┌───────────────────────▼─────────────────────────────────┐
                       │              NODE.JS + EXPRESS.JS BACKEND                 │
                       │  Auth | API Gateway | Multi-Agent Coordinator              │
                       └───────┬───────────────────────────────────┬─────────────┘
                               │                                   │
                       ┌───────▼────────┐                 ┌────────▼────────┐
                       │    FIREBASE     │                 │      MYSQL       │
                       │ Auth, Realtime  │                 │ Reports, Logs,   │
                       │ Notifications   │                 │ Threat History    │
                       └─────────────────┘                 └───────────────────┘
                               │
                       ┌───────▼───────────────────────────────────────────────┐
                       │              15 AGENTIC AI MODULES (Orchestrated)        │
                       │ Threat Detection → Risk Analysis → URL Investigation →    │
                       │ Message Analysis → Behavior Analysis → Threat Intel →      │
                       │ Future Prediction → Evidence/Explanation → Auto Response → │
                       │ Continuous Monitoring → Incident Report → Feedback →       │
                       │ Multi-Agent Coordinator → Adaptive Learning → Real-Time     │
                       └────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, React Router, HTML5, Vanilla CSS, Lucide Icons, Firebase Web SDK
- **Backend**: Node.js, Express, WebSockets (`ws`), JWT Auth, Helmet, CORS
- **Database**: MySQL (relational history logs, reports, users), Firebase Firestore (real-time threat alerts)

---

## 📁 Repository Scaffolding

```
d:\AI PHISHING ATTACK\
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/              # Reusable UI elements (Circular risk score cards, panels, forms)
│   │   ├── pages/                   # Navigable screens (Dashboard, login gateway, audit histories)
│   │   ├── services/api.js          # API service intercepting requests to attach JWT authentication
│   │   └── firebase/config.js       # Client side Firebase init & mock emulator fallback
│   ├── index.html
│   └── package.json
├── server/                          # Express backend
│   ├── agents/                      # Multi-Agent Coordination pipeline (15 specialized files)
│   ├── routes/                      # REST API routing controllers
│   ├── models/database.sql          # Relational SQL schemas
│   ├── middleware/                  # Security headers and JWT verification
│   ├── config/                      # MySQL database pooling and Firebase Admin configuration
│   ├── scratch/                     # Test scripts for multi-agent simulation
│   └── server.js                    # Express root server with WebSockets
└── README.md
```

---

## 🚀 Setting Up the Project

### Prerequisites
- Install **Node.js** (v18.0.0 or higher)
- Install **MySQL Server** (or use XAMPP)

---

### Step 1: Database Setup
1. Log in to your MySQL terminal:
   ```bash
   mysql -u root -p
   ```
2. Create a database for the application:
   ```sql
   CREATE DATABASE phishing_detector;
   ```
3. Run the initialization script located in `server/models/database.sql`:
   ```bash
   mysql -u root -p phishing_detector < server/models/database.sql
   ```

---

### Step 2: Configure Environment Variables
1. Create/edit `server/.env` with the following variables:
   ```env
   PORT=5000
   JWT_SECRET=your_custom_jwt_secret_token
   DISABLE_MYSQL=false
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=phishing_detector
   CLIENT_URL=http://localhost:5173
   ```

---

### Step 3: Install Dependencies & Run Backend
1. Open your terminal in the `server` directory and run:
   ```bash
   cd server
   npm install
   npm run dev
   ```
   *Note: If MySQL isn't running, the server gracefully falls back to an in-memory database simulation so you can check and run the UI without crashing.*

---

### Step 4: Install Dependencies & Run Frontend
1. Open a separate terminal inside the `client` directory and run:
   ```bash
   cd client
   npm install
   npm run dev
   ```
2. Open your browser and navigate to `http://localhost:5173`.

---

## 🛡️ Running Multi-Agent Scanners Manually

You can test the multi-agent preprocessors and coordinate pipeline directly by executing the test script:
```bash
cd server
node scratch/test_agents.js
```
This runs simulated safe, suspicious, and phishing inputs through the agent chain and outputs diagnostic telemetry logs of each agent.
