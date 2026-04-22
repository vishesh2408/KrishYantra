# 🚀 KrishYantra Central Backend API

The **KrishYantra Backend** is a high-performance Node.js/Express server that acts as the central orchestrator for the KrishYantra ecosystem. it manages user authentication, role-based access control, secure data persistence, and coordinates the communication between the front-end clients and the AI microservice.

---

## 🚀 Key Features

*   **🔐 Secure Authentication:** Implements hybrid authentication using **JWT** (JSON Web Tokens) for manual login and **Google OAuth 2.0** for one-tap access.
*   **🛡️ Hardened Security Layer:** Utilizes modern security middleware including **Helmet**, **XSS-Clean**, **Mongo-Sanitize**, and **Express-Rate-Limit** to protect against common web vulnerabilities.
*   **📡 Intelligence Proxy:** Seamlessly relays prediction requests (including leaf image buffers) to the Python/Flask AI microservice via **Axios**.
*   **💾 NoSQL Persistence:** Robust data modeling for Users, Farm Plots, and Prediction History using **Mongoose** and **MongoDB**.
*   **💬 Real-time Expert Chat:** Facilitates live communication between Farmers and Agronomists using **Socket.io**.
*   **📁 Binary Data Handling:** Uses **Multer** to process high-resolution agricultural images for AI diagnostics.

---

## 🛠️ Tech Stack

*   **Runtime Engine:** Node.js v18+
*   **Framework:** Express.js 5.x
*   **Database:** MongoDB Atlas (NoSQL)
*   **Object Modeling:** Mongoose
*   **Cryptography:** Bcrypt.js (Password hashing)
*   **Security Suite:** Helmet, HPP, XSS-Clean, Mongo-Sanitize
*   **Microservice Comms:** Axios
*   **Real-time:** Socket.io

---

## 📦 Installation & Setup

### 1. Prerequisite
Ensure you have Node.js and npm installed.

### 2. Clone and Navigate
```bash
cd backend
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Environment Variables
Create a `.env` file in the root directory and populate it with your specific credentials:
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret
AI_SERVICE_URL=http://localhost:5001
GOOGLE_CLIENT_ID=your_google_id
NODE_ENV=development
```

---

## 🏃 Running the Service

### Development Mode (Nodemon)
```bash
npm run dev
```
The server will start at `http://localhost:5000`.

### Production Mode
```bash
npm start
```

---

## 📡 API Routing Structure

| Prefix | Description | Key Modules |
| :--- | :--- | :--- |
| `/api/auth` | User Identity | Login, Register, Google OAuth, Profile Management. |
| `/api/predictions` | AI Integration | Proxy routes for Crop, Yield, and Disease diagnostics. |
| `/api/expert` | Agronomist Hub | Chat resolution, Query management, and Expert verification. |
| `/api/history` | Data Persistence | Historical lookup for past agricultural predictions. |
| `/api/market` | Economic Intel | Regional commodity price trends and forecasts. |
| `/api/weather` | Telemetry | Real-time weather data relay from OpenWeather. |

---

## 🛡️ Security Implementation Details

*   **XSS Protection:** Automatically cleans user-provided HTML to prevent script injection.
*   **NoSQL Injection:** Sanitizes inputs to prevent MongoDB operator manipulation.
*   **Rate Limiting:** Prevents brute-force attacks on the authentication endpoints.
*   **CORS:** Configured to strictly whitelist authorized Frontend Web and Mobile origins.

---

**© 2026 KrishYantra Project. All Rights Reserved.**
