# 🌾 KrishYantra: Integrated Agricultural AI Ecosystem

**KrishYantra** is a comprehensive, multi-stack precision farming platform designed to revolutionize agricultural decision-making through Artificial Intelligence. The ecosystem provides farmers with 100% data-driven recommendations for crops, fertilizers, yield forecasts, and disease diagnostics across web and mobile platforms.

---

## 🏗️ Project Architecture

The system is architected as a **Decoupled Microservice Topology** consisting of four primary specialized tiers:

1.  **🌿 AI Intelligence Service (`/ai_service`):**
    *   **Repository:** [vishesh2408/Crop-Recommendation-for-Farmer-and-Yield-Optimization](https://github.com/vishesh2408/Crop-Recommendation-for-Farmer-and-Yield-Optimization)
    *   **Tech:** Python, Flask, TensorFlow, Scikit-Learn.
    *   **Role:** Hosts the Random Forest and CNN models for all biological inferencing.
    *   *Port: 7860 (Optimized for Hugging Face)*

2.  **🚀 Central Backend API (`/backend`):**
    *   **Tech:** Node.js, Express, MongoDB, Socket.io.
    *   **Role:** Manages authentication, security, WebSocket chat, and acts as the intelligence proxy.
    *   *Port: 5000*

3.  **🖥️ Web Dashboard (`/frontend_web`):**
    *   **Tech:** React 19, Vite, Tailwind CSS 4, Chart.js.
    *   **Role:** Provides a high-performance administration and analytics interface for desktops.
    *   *Port: 3000*

4.  **📱 Native Mobile App (`/frontend_app`):**
    *   **Tech:** React Native, React Navigation, twrnc.
    *   **Role:** Delivers on-the-field diagnostic capabilities and real-time alerts for farmers.

---

## 🌟 Core Feature Suite

*   **🌱 Crop & Fertilizer Advisor:** Mapping soil N-P-K and pH to optimal crop and nutrient dosages.
*   **🩺 Visual Plant Pathology:** real-time leaf disease identification via MobileNetV2 CNN.
*   **📈 Smart Yield Forecasting:** Tonnage prediction based on geographical and seasonal variance.
*   **🤝 Hybrid Expert Chat:** Combining NLP-driven AI bots with real-time validated human Agronomist support.
*   **☁️ Precision Telemetry:** Hourly and 3-day regional weather forecasting.
*   **💹 Economic Insights:** Live commodity market price trends and volatility analysis.
*   **🌍 Universal Access:** Full multilingual support (English/Hindi) across all platforms.

---

## 📦 Quick Setup Guide

For detailed instructions on each service, please refer to the individual `README.md` files within each directory.

### Initial Execution Sequence:
1.  **Start AI Service:** Follow instructions in `/ai_service` to train models and start the Flask server.
2.  **Start Backend:** Configure `.env` in `/backend` and run `npm run dev`.
3.  **Start Web Dashboard:** Navigate to `/frontend_web` and run `npm run dev`.
4.  **Start Mobile App:** Navigate to `/frontend_app` and run `npm start` followed by `npm run android`.

---

## 🛡️ Security & Integrity

KrishYantra implements enterprise-grade security including:
*   **Hybrid Authentication:** JWT-based manual login + Google OAuth 2.0.
*   **Hardened Middleware:** Helmet, XSS-Clean, and NoSQL injection protection.
*   **Role-Based Access Control (RBAC):** Strict gating for Farmers, Agronomists, and Administrators.

---

**© 2026 KrishYantra Project. All Rights Reserved.**
