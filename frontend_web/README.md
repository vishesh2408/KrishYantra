# 🌿 KrishYantra Web Dashboard

The **KrishYantra Web Dashboard** is a state-of-the-art, responsive web application designed to empower farmers and agronomists with precision agricultural intelligence. Built with **React 19** and **Vite**, it provides a high-performance, immersive interface for managing soil health, crop diagnostics, and market trends.

---

## 🚀 Key Features

*   **📊 Precision Analytics Dashboard:** Interactive data visualizations (Radar & Bar charts) for soil health and yield performance using **Chart.js**.
*   **🩺 AI Diagnostic Hub:** Full-featured interface for crop disease detection and soil-specific fertilizer recommendations.
*   **☁️ Real-time Meteorological Intel:** Live 3-day and hourly weather forecasting integrated via external telemetry APIs.
*   **🤝 Hybrid Expert Chat:** A seamless communication bridge between users and verified human Agronomists using **Socket.io**.
*   **💹 Market Price Trends:** Live commodity price tracking and trend analysis for optimized economic decision-making.
*   **🌍 Multilingual Support:** Dynamic UI language switching (English/Hindi) to ensure accessibility for diverse farming communities.
*   **🔐 Secure Auth & RBAC:** Role-based access control with secure **Google OAuth** integration.

---

## 🛠️ Tech Stack

*   **Framework:** React 19 (Functional Components & Hooks)
*   **Build Tool:** Vite (Ultra-fast development & bundling)
*   **Styling:** Tailwind CSS 4.x (Utility-first design)
*   **Animations:** Framer Motion (Smooth micro-interactions)
*   **Charts:** Chart.js & React-Chartjs-2
*   **Icons:** Lucide React
*   **Routing:** React Router Dom v7
*   **Networking:** Axios & Socket.io-client

---

## 📦 Installation & Setup

### 1. Prerequisite
Ensure you have Node.js v18+ and npm installed.

### 2. Clone and Navigate
```bash
cd frontend_web
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Environment Variables
Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_id
VITE_SOCKET_URL=http://localhost:5000
```

---

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:3000` (or the port specified by Vite).

### Production Build
```bash
npm run build
npm run preview
```

---

## 🎨 UI & Aesthetics

*   **Glassmorphism Effects:** Subtle, modern translucent UI elements for a premium feel.
*   **Responsive Design:** Fully optimized for desktops, tablets, and smartphone browsers.
*   **Smart Loaders:** Custom radar-style loading animations to bridge AI inferencing delays.

---

**© 2026 KrishYantra Project. All Rights Reserved.**
