# 📱 KrishYantra Native Mobile App

The **KrishYantra Mobile Application** is a high-performance, cross-platform Android application built with **React Native**. Designed for field-level agricultural intelligence, it empowers farmers with real-time AI diagnostics, predictive analytics, and expert support directly from their smartphones.

---

## 🚀 Key Features

*   **📸 Visual Disease Diagnostic:** Integrates with the native camera to capture and classify crop diseases on-the-spot.
*   **📊 Mobile Analytics Suite:** On-the-go soil health and yield visualizations powered by **React Native Chart Kit**.
*   **📡 Off-Grid Persistence:** Securely stores agricultural history and session tokens using **Async Storage**.
*   **☁️ Field Weather Telemetry:** Real-time, location-based 3-day and hourly weather forecasting.
*   **💬 Instant Expert Connection:** Real-time chat with human Agronomists via **Socket.io** optimized for mobile networks.
*   **🔐 Native Google Sign-In:** Secure, one-tap authentication for rural accessibility.
*   **🌓 Tailored UI (Tailwind):** Modern, high-performance UI styled with **twrnc** (Tailwind for React Native).

---

## 🛠️ Tech Stack

*   **Framework:** React Native 0.83 / React 19
*   **Navigation:** React Navigation v7 (Bottom Tabs & Native Stack)
*   **Styling:** twrnc (Tailwind CSS logic for Native)
*   **Charts:** React Native Chart Kit
*   **Icons:** Lucide React Native
*   **Storage:** @react-native-async-storage/async-storage
*   **Hardware Integration:** react-native-image-picker (Camera)
*   **Networking:** Axios & Socket.io-client

---

## 📦 Installation & Setup

### 1. Prerequisite
*   Node.js v20+
*   Java Development Kit (JDK) 17+
*   Android Studio & Android SDK (for Android builds)

### 2. Clone and Navigate
```bash
cd frontend_app
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Environment Variables
Create a `.env` file in the root directory:
```env
API_URL=http://your-server-ip:5000/api
GOOGLE_WEB_CLIENT_ID=your_google_id
SOCKET_URL=http://your-server-ip:5000
```

---

## 🏃 Running the Application

### 📱 Running on Android Emulator (Recommended)

1. **Check Available Emulators:**
   ```bash
   emulator -list-avds
   ```
2. **Start the Emulator (e.g., Pixel 3):**
   ```bash
   emulator -avd Pixel_3
   ```
   *Note: If your name is different (e.g., `Pixel_3_API_30`), use the exact name from Step 1.*

3. **Verify Emulator Status:**
   ```bash
   adb devices
   ```
   *Expect output:* `emulator-5554 device`

4. **Start the React Native App:**
   ```bash
   npm run android
   # OR
   npx react-native run-android --avd Pixel_3
   ```

---

### ⚡ Troubleshooting & Pro-Tips

*   **Emulator Not Found:** Ensure the Android SDK emulator path is in your System Path:
    `C:\Users\hp\AppData\Local\Android\Sdk\emulator`
*   **Stuck on Loading:** Run `npx react-native start --reset-cache` to clear Metro bundling issues.
*   **Optimal Workflow:** Always run the bundler and the android launcher in separate terminals:
    *   **Terminal 1:** `npx react-native start`
    *   **Terminal 2:** `npx react-native run-android`

---

## 🛠️ Build & Deployment

*   **Android Build (APK/AAB):**
    ```bash
    cd android && ./gradlew assembleRelease
    ```
*   **Optimization:** Configured with ProGuard and hermes-engine for reduced APK size and high-speed execution.

---

**© 2026 KrishYantra Project. All Rights Reserved.**
