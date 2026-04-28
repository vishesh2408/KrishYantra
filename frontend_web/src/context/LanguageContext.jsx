import React, { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('en'); // 'en' or 'hi'

    const toggleLanguage = () => {
        setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
    };

    const translations = {
        en: {
            nav: {
                dashboard: "Dashboard",
                cropAdvisor: "Crop Advisor",
                yieldPredictor: "Yield Predictor",
                myActivity: "My Activity",
                precisionFarming: "Precision Farming",
                marketInsights: "Market Insights",
                diseaseDetect: "Disease Detect",
                fertilizerPrediction: "Fertilizer Prediction",
                myPlots: "My Plots",
                services: "Services",
                analytics: "Analytics",
                login: "Log In",
                join: "Join Now",
                profile: "My Profile",
                logout: "Logout",
                welcome: "Welcome",
                lightMode: "Light Mode",
                darkMode: "Dark Mode",
                menuLabel: "Menu",
                agronomistWorkspace: "Agronomist Workspace",
                adminDashboard: "Admin Dashboard",
                settings: "Settings"
            },
            mission: {
                title: "Global Mission",
                subtitle: "Pioneering {sustainable} Agriculture",
                description: "The {krishyantra} system represents a major leap toward a future where technology and agriculture coexist harmoniously to address {foodSecurity} and {sustainabilityChallenges} worldwide.",
                krishyantra: "KrishYantra",
                sustainable: "Sustainable",
                foodSecurity: "food security",
                sustainabilityChallenges: "sustainability challenges",
                pillars: {
                    transparency: {
                        title: "Transparency",
                        desc: "Verified data & AI audibility."
                    },
                    monitoring: {
                        title: "Monitoring",
                        desc: "24/7 satellite-derived soil health."
                    },
                    planning: {
                        title: "Strategic Planning",
                        desc: "Predictive irrigation & rotation."
                    }
                },
                btn: "View System Integrity"
            },
            dashboard: {
                heroTitle: "Empowering Your Farm with",
                heroSubtitle: "Unlock the potential of your land with AI-driven insights.",
                predictYield: "Predict My Yield",
                cards: {
                    iot: { title: "Real-time Data", desc: "Connect IoT sensors for live soil tracking." },
                    planning: { title: "Smart Planning", desc: "Crop rotation plans based on field history." },
                    market: { title: "Global Scale", desc: "Analyze regional satellite data trends." },
                    disease: { title: "Disease Check", desc: "Upload photos to detect crop diseases." },
                    activity: { title: "My Activity", desc: "View your past recommendations and yields." },
                    myPlots: { title: "My Farm Plots", desc: "Manage your farm fields, areas, and soil types for precision analysis" },
                    analytics: { title: "Analytics & Insights", desc: "View weather trends, yield predictions & soil health charts" },
                    joinAgronomist: "Join as Agronomist",
                    recentAlerts: "Recent alerts"
                }
            },
            aiTools: {
                title: "AI Agriculture Tools",
                subtitle: "Advanced machine learning models to assist your farming journey.",
                tabs: {
                    crop: "Crop Recommendation",
                    fertilizer: "Fertilizer Prediction",
                    yield: "Yield Prediction",
                    disease: "Disease Detection"
                }
            },
            forms: {
                common: {
                    submit: "Submit",
                    loading: "Processing...",
                    result: "Result",
                    error: "Error",
                    select: "Select",
                    today: "Today",
                    live: "Live",
                    update: "Update",
                    lastUpdated: "Last updated",
                    all: "All"
                },
                crop: {
                    title: "Crop Recommendation",
                    nitrogen: "Nitrogen (N)",
                    phosphorus: "Phosphorus (P)",
                    potassium: "Potassium (K)",
                    temperature: "Temperature (°C)",
                    humidity: "Humidity (%)",
                    ph: "pH Level",
                    rainfall: "Rainfall (mm)",
                    placeholders: {
                        N: "e.g., 90",
                        P: "e.g., 42",
                        K: "e.g., 43",
                        temperature: "e.g., 20",
                        humidity: "e.g., 80",
                        ph: "e.g., 6.5",
                        rainfall: "e.g., 200"
                    },
                    btn: "Get Recommendation",
                    success: "Recommended Crop:"
                },
                fertilizer: {
                    title: "Fertilizer Recommendation",
                    cropName: "Crop Name",
                    placeholders: {
                        cropName: "e.g. rice, maize"
                    },
                    btn: "Recommend Fertilizer",
                    success: "Recommended Fertilizer:",
                    usage: "Usage:"
                },
                yield: {
                    title: "Yield Prediction",
                    state: "State Name",
                    district: "District Name",
                    year: "Crop Year",
                    season: "Season",
                    crop: "Crop",
                    area: "Area (Hectares)",
                    btn: "Predict Production",
                    success: "Predicted Production:",
                    unit: "Tonnes (approx)"
                },
                disease: {
                    title: "Plant Disease Detection",
                    uploadText: "Click or Drag to Upload Plant Leaf Image",
                    btn: "Analyze Image",
                    success: "Analysis Result:",
                    confidence: "Confidence:",
                    sourceLabel: "DISEASE ANALYSIS SOURCE",
                    selectPlot: "Select Affected Plot (Optional)",
                    autoLoadInfo: "This image will be automatically loaded when you open the Disease Detection tool."
                },
                auth: {
                    signInTitle: "Sign in to your account",
                    signInSubtitle: "Or start your free precision trial",
                    registerNow: "register now",
                    email: "Email Address",
                    password: "Password",
                    forgotPassword: "Forgot your password?",
                    signInBtn: "Sign In",
                    googleSignIn: "Sign in with Google",
                    noAccount: "Don't have an account?",
                    welcomeBack: "Welcome Back",
                    selectProfile: "Select which profile you want to access",
                    accessDashboard: "Access {role} dashboard",
                    backToLogin: "Back to Login",
                    loggingIn: "Logging in...",
                    loginSuccess: "Login Successful",
                    googleSuccess: "Google Login Successful",
                    createAccount: "Create your account",
                    joinFarmers: "Join thousands of smart farmers today",
                    fullName: "Full Name",
                    confirmPassword: "Confirm Password",
                    signUpBtn: "Sign Up",
                    alreadyAccount: "Already have an account?",
                    verifyEmail: "Verify Email",
                    verificationSent: "We sent a code to {email}. Please enter it below.",
                    verifyCodeBtn: "Verify Code",
                    backToSignUp: "Back to sign up",
                    resetPassword: "Reset Password",
                    enterOtp: "Enter OTP",
                    resetPassDesc: "Enter your email to receive a One-Time Password (OTP).",
                    enterOtpDesc: "Check your email for the OTP and set a new password.",
                    sendOtpBtn: "Send OTP",
                    newPassword: "New Password",
                    resetPasswordBtn: "Reset Password",
                    resendOtp: "Resend OTP / Change Email",
                    registrationSuccess: "Registration successful! Please check your email for the OTP.",
                    emailVerified: "Email verified and account created!",
                    passwordResetSuccess: "Password reset successful! Logging you in...",
                    setNewPassword: "Set New Password",
                    passwordsNotMatch: "Passwords don't match",
                    orContinue: "Or continue with",
                    reviewerNote: "App reviewer or curious user?",
                    switchDemo: "Switch to Demo Mode",
                    demoFilled: "Demo credentials auto-filled!"
                }
            },
            market: {
                title: "Market Insights",
                subtitle: "Real-time mandi prices and agricultural trends.",
                searchPlaceholder: "Type to search...",
                filter: "Filter",
                filterTitle: "Filter Markets",
                clearAll: "Clear All",
                state: "State",
                district: "District",
                market: "Market",
                commodity: "Commodity",
                allStates: "All States",
                allDistricts: "All Districts",
                forecast: "Forecast",
                aiPrediction: "AI Prediction",
                analysing: "AI analyzing market trends...",
                outlook: "3-Month Price Outlook based on seasonality & historical volatility",
                expectedPrice: "Expected Price",
                monthLabel: "M",
                disclaimer: "*Predictions are generated using AI modeling and should be used as strategic guidance, not financial certainty. Market dynamics can shift rapidly.",
                trendAnalysis: "Price Trend Analysis",
                topMarkets: "Top 10 Markets for current search",
                liveData: "Live Data",
                latestUpdates: "Latest Updates",
                viewAll: "View All News",
                priceTrends: "Price Trends (Last 7 Days)",
                unit: "/ Qt",
                noPrices: "No prices found.",
                noAlerts: "No Recent Alerts",
                loading: "Loading market data...",
                error: "Failed to load market prices.",
                note: "Market Note",
                today: "Today"
            },
            precision: {
                title: "Precision Farming",
                subtitle: "Monitor soil health, track nutrient levels over time, and use data to optimize your resource usage for maximum yield.",
                weather: "Real-time Weather",
                weatherLocation: "Current Location",
                weatherPortal: "IMD Official Weather Portal",
                officialData: "Official Data for all Indian States & Districts",
                connectingImd: "Connecting to IMD Gateway...",
                cityForecast7Day: "7-Day City Forecast",
                today: "Today",
                distWarnings: "Dist. Warnings",
                noWarning: "No Warning",
                activeAlert: "Active Alert Issued",
                telemetryPending: "Telemetry pending...",
                officialRainfall: "Official Rainfall",
                dailyRecorded: "Daily Recorded",
                weekly: "Weekly",
                category: "Category",
                sourceImd: "Source: India Meteorological Department (IMD) - Data provided for agricultural planning purposes only.",
                aiInsights: "AI Insights & Planning",
                sowingWindow: "Sowing Window",
                avgTempLabel: "Avg Temp",
                optimalConditions: "Optimal conditions for most Kharif/Rabi crops.",
                stressDetected: "Conditions may be stressful for sensitive seedlings.",
                irrigationAdvice: "Irrigation Advice",
                waterNeeded: "Irrigation recommended immediately.",
                adequate: "Soil moisture adequate. No irrigation needed.",
                cropRotation: "Crop Rotation",
                selectPrevCrop: "Select Previous Crop",
                recNext: "Recommended Next",
                smartPlanner: "3-Day Smart Irrigation Planner",
                aiScheduled: "AI-Scheduled",
                maxTemp: "Max Temp",
                fullIrrigation: "Full Irrigation",
                skipIrrigation: "Skip Irrigation",
                lightMist: "Light Mist",
                precisionTip: "Precision Tip",
                precisionTipDesc: "Planning your irrigation around the 3-day schedule ensures optimal root hydration while saving up to 25% more water.",
                soilMoisture: "Surface Soil Moisture",
                soilTemp: "Soil Temperature (0cm)",
                satelliteEst: "Satellite Estimation",
                stats: {
                    moisture: "Avg. Soil Moisture",
                    ph: "Soil pH Level",
                    npk: "N-P-K Balance",
                    health: "Field Health"
                },
                charts: {
                    nutrients: "Nutrient Trends (N & P)",
                    moisture: "Real-time Soil Moisture"
                },
                advice: {
                    healthy: "Soil seems healthy. Maintain current practices.",
                    lowN: "Nitrogen is low. Recommend applying Urea (46% N) at 100 kg/ha.",
                    lowP: "Phosphorus is low. Apply DAP (Di-ammonium Phosphate) at 50 kg/ha.",
                    lowK: "Potassium is low. Apply MOP (Muriate of Potash) at 60 kg/ha.",
                    analyzing: "Analyzing soil composition...",
                    locationNotFound: "Location not found. Please try another city.",
                    detecting: "Detecting Location...",
                    yourLocation: "Your Location",
                    enterMarketPrice: "Please enter atleast Market Price to see insights.",
                    analysisComplete: "AI Analysis Complete!"
                },
                rotationData: {
                    rice: { rec: "Wheat, Pulses, or Mustard", reason: "Restores nitrogen and breaks pest cycles common in paddy fields." },
                    wheat: { rec: "Legumes (Moong/Urad) or Maize", reason: "Legumes fix nitrogen; Maize utilizes different soil zones." },
                    maize: { rec: "Soybean or Groundnut", reason: "Legumes replenish nutrients depleted by heavy feeders like Maize." },
                    cotton: { rec: "Wheat or Sorghum", reason: "Break root maggot cycles and improve soil structure." },
                    sugarcane: { rec: "Ratoon or Legumes", reason: "Intercropping with legumes maintains soil fertility." }
                },
                calculator: {
                    title: "Fertilizer Calculator & Investment Planner",
                    n: "Nitrogen (N)",
                    p: "Phosphorus (P)",
                    k: "Potassium (K)",
                    btn: "Calculate All Insights",
                    result: "AI Fertilizer Result",
                    investmentInputs: "Investment Planning Inputs",
                    area: "Area (ha)",
                    targetYield: "Target Yield (T/HA)",
                    marketPrice: "Market Price (₹/T)",
                    seedCost: "Seed Cost (₹)",
                    miscCost: "Misc Cost (₹)",
                    generateBtn: "Generate AI Analysis & Insights",
                    processing: "Processing AI Model...",
                    download: "Download Analysis Report",
                    risk: "Risk",
                    plannedYield: "Planned Yield",
                    expectedRev: "Expected Revenue",
                    inputCosts: "Input Costs",
                    netProfit: "Est. Net Profit",
                    roi: "ROI",
                    detectingLoc: "Detecting Location...",
                    yourLocation: "Your Location",
                    locNotFound: "Location not found. Please try another city.",
                    investmentInsights: "Investment Insights",
                    low: "Low",
                    moderate: "Moderate",
                    high: "High",
                    tons: "Tons",
                    analysisComplete: "AI Analysis Complete!",
                    enterMarketPrice: "Please enter at least Market Price to see insights.",
                    plotSelected: 'Plot "{name}" selected. Data synced.',
                    cityPlaceholder: "City name...",
                    temp: "Temp",
                    humidity: "Humidity",
                    wind: "Wind",
                    gpsNotice: "Real-time insights are calibrated using your GPS location for maximum accuracy.",
                    noData: "No data available for this selection.",
                    day: "Day",
                    issued: "Issued",
                    normal: "Normal",
                    next3Days: "Next 3 Days",
                    soilMoistureLabel: "Soil Moisture",
                    rainForecast: "Rain Forecast",
                    analyzingSoil: "Analyzing soil composition...",
                    maintainPractices: "Soil seems healthy. Maintain current practices.",
                    lowN: "Nitrogen is low. Recommend applying Urea (46% N) at 100 kg/ha.",
                    lowP: "Phosphorus is low. Apply DAP (Di-ammonium Phosphate) at 50 kg/ha.",
                    lowK: "Potassium is low. Apply MOP (Muriate of Potash) at 60 kg/ha.",
                    crops: {
                        rice: "Rice",
                        wheat: "Wheat",
                        maize: "Maize",
                        cotton: "Cotton",
                        sugarcane: "Sugarcane"
                    },
                    rotation: {
                        rice: "Wheat, Pulses, or Mustard",
                        reasonRice: "Restores nitrogen and breaks pest cycles common in paddy fields.",
                        wheat: "Legumes (Moong/Urad) or Maize",
                        reasonWheat: "Legumes fix nitrogen; Maize utilizes different soil zones.",
                        maize: "Soybean or Groundnut",
                        reasonMaize: "Legumes replenish nutrients depleted by heavy feeders like Maize.",
                        cotton: "Wheat or Sorghum",
                        reasonCotton: "Break root maggot cycles and improve soil structure.",
                        sugarcane: "Ratoon or Legumes",
                        reasonSugarcane: "Intercropping with legumes maintains soil fertility."
                    }
                }
            },
            analytics: {
                title: "Analytics & Insights",
                subtitle: "Visualize weather trends, yield predictions, and soil health metrics",
                refresh: "Refresh Data",
                weatherTab: "Weather Trends",
                yieldTab: "Yield Predictions",
                soilTab: "Soil Health",
                cropTab: "Crop Advisor",
                fertTab: "Fertilizer",
                diseaseTab: "Disease",
                avgTemp: "Avg Temperature",
                totalRain: "Total Rainfall",
                avgYield: "Avg Yield",
                avgPH: "Avg Soil pH",
                topDisease: "Top Disease",
                topFert: "Top Fertilizer",
                totalScans: "Total Scans",
                yieldCount: "Yield Predictions",
                soilCount: "Soil Tests",
                fertHistory: "Fertilizer Logs",
                diseaseScans: "Disease Scans",
                charts: {
                    temp: "Temperature (°C)",
                    humidity: "Humidity (%)",
                    precipitation: "Precipitation (mm)",
                    rainChance: "Rain Chance (%)",
                    wind: "Max Wind (km/h)",
                    uv: "UV Index",
                    predictedYield: "Predicted Yield (tons)",
                    correctedYield: "Corrected Yield (tons)",
                    cropDist: "Crop Distribution",
                    yieldSeason: "Yield by Season",
                    avgYieldLabel: "Average Yield (tons)",
                    soilComposition: "Soil Nutrient Composition",
                    phosphorus: "Phosphorus (P)",
                    potassium: "Potassium (K)",
                    ph: "pH Level",
                    kharif: "Kharif",
                    rabi: "Rabi",
                    zaid: "Zaid",
                    whole: "Whole Year",
                    healthy: "Healthy",
                    latestTest: "Latest Test",
                    average: "Average",
                    npkTrend: "N-P-K Trend Analysis",
                    phDist: "pH Level Distribution",
                    cropRecs: "Crop Recommendations",
                    fertUsage: "Fertilizer Usage",
                    fertTimeline: "Fertilizer History",
                    nitrogenReq: "Nitrogen Level (Requested)",
                    diseasePrev: "Disease Prevalence",
                    confidenceTime: "Detection Confidence (%)",
                    testNum: "Test #",
                    scanNum: "Scan #",
                    cropNum: "Crop #"
                },
                empty: {
                    weather: "No Weather Data",
                    weatherDesc: "Weather data will appear after loading.",
                    yield: "No Yield Data",
                    yieldDesc: "Predict yields on the Yield Predictor page to see analytics.",
                    soil: "No Soil Data",
                    soilDesc: "Get crop recommendations on the Crop Advisor page to see soil analytics.",
                    fert: "No Fertilizer Data",
                    fertDesc: "Get fertilizer recommendations on the Fertilizer Advisor page to see analytics.",
                    disease: "No Disease Data",
                    diseaseDesc: "Use the Disease Detection tool to see scans history."
                }
            },
            plots: {
                title: "My Farm",
                titleAccent: "Plots",
                subtitle: "Manage and monitor your fields with precision",
                stats: {
                    total: "TOTAL PLOTS",
                    area: "TOTAL AREA",
                    crops: "CROPS",
                    unit: "HA"
                },
                card: {
                    area: "AREA SIZE",
                    soilType: "SOIL TYPE",
                    unknown: "Unknown",
                    noDesc: "No description provided for this field.",
                    ha: "HA"
                },
                empty: {
                    loading: "Loading your fields...",
                    title: "No Plots Found",
                    desc: "Start by adding your first farm plot to begin precision tracking and soil analysis.",
                    btn: "Register First Plot"
                },
                modal: {
                    refine: "Refine Plot",
                    register: "Register New Plot",
                    systemRegistry: "KRISHYANTRA PRECISION SYSTEM",
                    labels: {
                        name: "Plot Identification *",
                        area: "Total Area (Hectares) *",
                        location: "Geographical Location *",
                        soil: "Soil Composition",
                        crop: "Main Crop / Variant",
                        notes: "Technical Notes"
                    },
                    placeholders: {
                        name: "e.g. North Ridge Field",
                        area: "e.g. 2.5",
                        location: "Village, District or GPS",
                        soil: "e.g. Black Soil, Alluvial",
                        crop: "e.g. Basmati Rice",
                        notes: "Any specific characteristics..."
                    },
                    analysisLabel: "ANALYSIS INPUTS:",
                    tabs: {
                        basic: "Basic",
                        crop: "Crop",
                        yield: "Yield",
                        fertilizer: "Fertilizer",
                        disease: "Disease"
                    }
                },
                actions: {
                    abort: "ABORT",
                    commit: "COMMIT UPDATES",
                    register: "SYSTEM REGISTRY"
                },
                soilTypes: {
                    alluvial: "Alluvial",
                    black: "Black",
                    red: "Red",
                    laterite: "Laterite",
                    desert: "Desert",
                    mountain: "Mountain",
                    other: "Other",
                    unknown: "Unknown"
                },
                alerts: {
                    updated: "Plot updated successfully",
                    created: "New plot added successfully",
                    deleted: "Plot deleted",
                    failed: "Operation failed",
                    deleteConfirm: "Are you sure you want to delete this plot? All historical data associated with it will remain but will no longer be linked to a plot."
                }
            },
            settings: {
                title: "Settings",
                subtitle: "Customize your KrisYantra experience",
                sections: {
                    appearance: "Appearance",
                    location: "Location",
                    security: "Security",
                    privacy: "Data & Privacy",
                    notifications: "Notifications",
                    support: "Help & Support",
                    advanced: "Advanced & Security"
                },
                labels: {
                    darkMode: "Dark Mode",
                    darkDesc: "Currently using dark theme",
                    lightDesc: "Currently using light theme",
                    tempUnit: "Temperature Unit",
                    tempDesc: "Used across weather displays",
                    appLang: "App Language",
                    langDesc: "Choose your preferred language",
                    autoLoc: "Auto-Detect Location",
                    autoLocDesc: "Use browser geolocation for weather & farming data",
                    defLoc: "Default Location",
                    changePass: "Change Password",
                    passDesc: "Update your account password",
                    twoFactor: "Two-Factor Authentication",
                    twoFactorDesc: "Active — Extra layer of security",
                    twoFactorOff: "Disabled — Enable for extra protection",
                    loginNotif: "Login Notifications",
                    loginNotifDesc: "Get email alerts for new logins",
                    permGuide: "Permission Guide",
                    permDesc: "How we use Camera & Location",
                    weatherAlerts: "Weather Alerts",
                    weatherDesc: "Get notified about severe weather",
                    marketUpdates: "Market Updates",
                    marketDesc: "Crop price change notifications",
                    cropReminders: "Crop Reminders",
                    cropDesc: "Seasonal farming reminders",
                    contact: "Contact Support",
                    contactDesc: "Get help from our team",
                    faq: "FAQ",
                    faqDesc: "Frequently asked questions",
                    privacy: "Privacy Policy",
                    privacyDesc: "How we handle your data",
                    version: "App Version",
                    reset: "Reset All Settings",
                    resetDesc: "Restore default preferences",
                    delete: "Delete Account",
                    deleteDesc: "Permanently remove your account and data"
                },
                actions: {
                    update: "Update",
                    hide: "Hide",
                    show: "Show"
                },
                placeholders: {
                    currentPass: "Current Password",
                    newPass: "New Password",
                    confirmPass: "Confirm New Password"
                }
            },
            activity: {
                title: "My Activity",
                subtitle: "Track your farming history and AI predictions.",
                tabs: {
                    crop: "Crops",
                    yield: "Yield",
                    fertilizer: "Fertilizer",
                    disease: "Disease"
                },
                soil: {
                    recommended: "Recommended Crop",
                    temp: "Temp:",
                    humidity: "Humidity:",
                    ph: "pH:",
                    rain: "Rain:"
                },
                yield: {
                    predicted: "Predicted Yield",
                    crop: "Crop:",
                    location: "Location:",
                    season: "Season:",
                    area: "Area:"
                },
                fertilizer: {
                    recommended: "Recommended Fertilizer",
                    moisture: "Moisture:"
                },
                disease: {
                    title: "Disease Identification",
                    confidence: "Confidence:",
                    treatment: "Treatment",
                    noTreatment: "No treatment info available",
                    showImg: "Show Image",
                    hideImg: "Hide Image"
                },
                empty: {
                    title: "No {type} History",
                    desc: "No records found for this category.",
                    tryNow: "Try Now"
                },
                download: "Download Report",
                loading: "Assembling Activity Logs..."
            },
            footer: {
                description: "Empowering global agriculture with state-of-the-art Hybrid Machine Learning frameworks. Transitioning traditional farming into predictable, sustainable precision asset management.",
                quickLinks: "Quick Links",
                aiModules: "AI Engine Modules",
                getInTouch: "Get in Touch",
                address: "KrishYantra \nLPU, Phagwara, Punjab, India",
                rights: "All rights reserved.",
                privacyPolicy: "Privacy Policy",
                terms: "Terms of Service",
                dataSafety: "Data Safety",
                targetAudience: "Target Audience",
                links: {
                    dashboard: "Dashboard",
                    myPlots: "My Plots",
                    precisionFarming: "Precision Farming",
                    marketInsights: "Market Insights",
                    analytics: "Analytics",
                    cropAdvisor: "Crop Recommendation",
                    yieldPredictor: "Yield Prediction",
                    fertilizerAdvisor: "Fertilizer Logic",
                    diseaseDetection: "Plant Disease CNN"
                }
            }
        },
        hi: {
            nav: {
                dashboard: "डेशबोर्ड",
                cropAdvisor: "फसल सलाहकार",
                yieldPredictor: "उपज अनुमान",
                fertilizerPrediction: "उर्वरक भविष्यवाणी",
                myActivity: "मेरी गतिविधि",
                precisionFarming: "सटीक खेती",
                marketInsights: "बाजार भाव",
                diseaseDetect: "रोग पहचान",
                services: "सेवाएं",
                myPlots: "मेरे खेत",
                analytics: "विश्लेषण",
                login: "लॉग इन",
                join: "जुड़ें",
                profile: "मेरी प्रोफाइल",
                logout: "लॉग आउट",
                welcome: "स्वागत है",
                lightMode: "लाइट मोड",
                darkMode: "डार्क मोड",
                menuLabel: "मेन्यू",
                agronomistWorkspace: "एग्रोनोमिस्ट वर्कस्पेस",
                adminDashboard: "एडमिन डेशबोर्ड",
                settings: "सेटिंग्स"
            },
            mission: {
                title: "वैश्विक मिशन",
                subtitle: "{sustainable} कृषि में अग्रणी",
                description: "{krishyantra} प्रणाली उस भविष्य की ओर एक बड़ी छलांग का प्रतिनिधित्व करती है जहाँ तकनीक और कृषि भविष्य के {foodSecurity} और {sustainabilityChallenges} का समाधान करने के लिए सद्भावपूर्ण सह-अस्तित्व में हैं।",
                krishyantra: "KrishYantra",
                sustainable: "स्थिर",
                foodSecurity: "खाद्य सुरक्षा",
                sustainabilityChallenges: "स्थिरता चुनौतियों",
                pillars: {
                    transparency: {
                        title: "पारदर्शिता",
                        desc: "सत्यापित डेटा और AI स्पष्टता।"
                    },
                    monitoring: {
                        title: "निगरानी",
                        desc: "24/7 उपग्रह-आधारित मृदा स्वास्थ्य।"
                    },
                    planning: {
                        title: "रणनीतिक योजना",
                        desc: "अनुमानित सिंचाई और फसल चक्र।"
                    }
                },
                btn: "सिस्टम अखंडता देखें"
            },
            dashboard: {
                heroTitle: "अपने खेत को सशक्त बनाएं",
                heroSubtitle: "AI-संचालित जानकारी के साथ अपनी भूमि की क्षमता को अनलॉक करें।",
                predictYield: "उपज का अनुमान लगाएं",
                cards: {
                    iot: { title: "रियल-टाइम डेटा", desc: "मिट्टी की ट्रैकिंग के लिए IoT सेंसर कनेक्ट करें।" },
                    planning: { title: "स्मार्ट योजना", desc: "खेत के इतिहास पर आधारित फसल चक्र योजनाएं।" },
                    market: { title: "वैश्विक स्तर", desc: "क्षेत्रीय उपग्रह डेटा रुझानों का विश्लेषण करें।" },
                    disease: { title: "रोग जांच", desc: "फसल रोगों का पता लगाने के लिए फोटो अपलोड करें।" },
                    activity: { title: "मेरी गतिविधि", desc: "अपनी पिछली सिफारिशें और उपज देखें।" },
                    myPlots: { title: "मेरे फार्म प्लॉट", desc: "परिशुद्धता विश्लेषण के लिए अपने कृषि क्षेत्रों और मिट्टी के प्रकारों का प्रबंधन करें" },
                    analytics: { title: "विश्लेषण और जानकारी", desc: "मौसम के रुझान, उपज की भविष्यवाणी और मिट्टी के स्वास्थ्य चार्ट देखें" },
                    joinAgronomist: "एग्रोनोमिस्ट के रूप में जुड़ें",
                    recentAlerts: "हालिया अलर्ट"
                }
            },
            aiTools: {
                title: "AI कृषि उपकरण",
                subtitle: "आपकी खेती की यात्रा में सहायता के लिए उन्नत मशीन लर्निंग मॉडल।",
                tabs: {
                    crop: "फसल सिफारिश",
                    fertilizer: "उर्वरक भविष्यवाणी",
                    yield: "उपज भविष्यवाणी",
                    disease: "रोग पहचान"
                }
            },
            forms: {
                common: {
                    submit: "जमा करें",
                    loading: "प्रक्रिया जारी है...",
                    result: "परिणाम",
                    error: "त्रुटि",
                    select: "चुनें",
                    today: "आज",
                    live: "लाइव",
                    update: "अपडेट",
                    lastUpdated: "अंतिम अपडेट",
                    all: "सभी"
                },
                crop: {
                    title: "फसल सिफारिश",
                    nitrogen: "नाइट्रोजन (N)",
                    phosphorus: "फॉस्फोरस (P)",
                    potassium: "पोटेशियम (K)",
                    temperature: "तापमान (°C)",
                    humidity: "नमी (%)",
                    ph: "pH स्तर",
                    rainfall: "वर्षा (mm)",
                    placeholders: {
                        N: "उदा., 90",
                        P: "उदा., 42",
                        K: "उदा., 43",
                        temperature: "उदा., 20",
                        humidity: "उदा., 80",
                        ph: "उदा., 6.5",
                        rainfall: "उदा., 200"
                    },
                    btn: "सिफारिश प्राप्त करें",
                    success: "अनुशंसित फसल:"
                },
                fertilizer: {
                    title: "उर्वरक सिफारिश",
                    cropName: "फसल का नाम",
                    placeholders: {
                        cropName: "उदा. चावल, मक्का"
                    },
                    btn: "उर्वरक सुझाएं",
                    success: "अनुशंसित उर्वरक:",
                    usage: "उपयोग:"
                },
                yield: {
                    title: "उपज भविष्यवाणी",
                    state: "राज्य का नाम",
                    district: "जिले का नाम",
                    year: "फसल वर्ष",
                    season: "मौसम",
                    crop: "फसल",
                    area: "क्षेत्रफल (हेक्टेयर)",
                    btn: "उत्पादन का अनुमान लगाएं",
                    success: "अनुमानित उत्पादन:",
                    unit: "टन (लगभग)"
                },
                disease: {
                    title: "पौध रोग पहचान",
                    uploadText: "पौधे की पत्ती की फोटो अपलोड करने के लिए क्लिक करें या खींचें",
                    btn: "छवि का विश्लेषण करें",
                    success: "विश्लेषण परिणाम:",
                    confidence: "विश्वास:",
                    sourceLabel: "रोग विश्लेषण स्रोत",
                    selectPlot: "प्रभावित प्लॉट चुनें (वैकल्पिक)",
                    autoLoadInfo: "जब आप रोग पहचान उपकरण खोलेंगे तो यह छवि अपने आप लोड हो जाएगी।"
                },
                auth: {
                    signInTitle: "अपने खाते में साइन इन करें",
                    signInSubtitle: "या अपना मुफ्त प्रिसिजन ट्रायल शुरू करें",
                    registerNow: "अभी पंजीकरण करें",
                    email: "ईमेल पता",
                    password: "पासवर्ड",
                    forgotPassword: "अपना पासवर्ड भूल गए?",
                    signInBtn: "साइन इन करें",
                    googleSignIn: "गूगल के साथ साइन इन करें",
                    noAccount: "खाता नहीं है?",
                    welcomeBack: "स्वागत है",
                    selectProfile: "चुनें कि आप किस प्रोफाइल को एक्सेस करना चाहते हैं",
                    accessDashboard: "{role} डैशबोर्ड एक्सेस करें",
                    backToLogin: "लॉगिन पर वापस जाएं",
                    loggingIn: "लॉग इन हो रहा है...",
                    loginSuccess: "लॉगिन सफल",
                    googleSuccess: "गूगल लॉगिन सफल",
                    createAccount: "अपना खाता बनाएं",
                    joinFarmers: "आज ही हजारों स्मार्ट किसानों से जुड़ें",
                    fullName: "पूरा नाम",
                    confirmPassword: "पासवर्ड की पुष्टि करें",
                    signUpBtn: "साइन अप करें",
                    alreadyAccount: "पहले से ही एक खाता है?",
                    verifyEmail: "ईमेल सत्यापित करें",
                    verificationSent: "हमने {email} पर एक कोड भेजा है। कृपया इसे नीचे दर्ज करें।",
                    verifyCodeBtn: "कोड सत्यापित करें",
                    backToSignUp: "साइन अप पर वापस जाएं",
                    resetPassword: "पासवर्ड रीसेट करें",
                    enterOtp: "OTP दर्ज करें",
                    resetPassDesc: "वन-टाइम पासवर्ड (OTP) प्राप्त करने के लिए अपना ईमेल दर्ज करें।",
                    enterOtpDesc: "OTP के लिए अपना ईमेल देखें और नया पासवर्ड सेट करें।",
                    sendOtpBtn: "OTP भेजें",
                    newPassword: "नया पासवर्ड",
                    resetPasswordBtn: "पासवर्ड रीसेट करें",
                    resendOtp: "OTP पुन: भेजें / ईमेल बदलें",
                    registrationSuccess: "पंजीकरण सफल! कृपया OTP के लिए अपना ईमेल देखें।",
                    emailVerified: "ईमेल सत्यापित और खाता बनाया गया!",
                    passwordResetSuccess: "पासवर्ड रीसेट सफल! आपको लॉग इन किया जा रहा है...",
                    setNewPassword: "नया पासवर्ड सेट करें",
                    passwordsNotMatch: "पासवर्ड मेल नहीं खाते",
                    orContinue: "या इसके साथ जारी रखें",
                    reviewerNote: "ऐप समीक्षक या उत्सुक उपयोगकर्ता?",
                    switchDemo: "डेमो मोड पर स्विच करें",
                    demoFilled: "डेमो क्रेडेंशियल ऑटो-फिल!"
                }
            },
            market: {
                title: "बाजार भाव",
                subtitle: "वास्तविक समय मंडी कीमतें और कृषि रुझान।",
                searchPlaceholder: "खोजने के लिए टाइप करें...",
                filter: "फ़िल्टर",
                filterTitle: "बाजार फिल्टर",
                clearAll: "सभी साफ करें",
                state: "राज्य",
                district: "जिला",
                market: "मंडी/बाजार",
                commodity: "वस्तु/फसल",
                allStates: "सभी राज्य",
                allDistricts: "सभी जिले",
                forecast: "पूर्वानुमान",
                aiPrediction: "AI भविष्यवाणी",
                analysing: "AI बाजार के रुझानों का विश्लेषण कर रहा है...",
                outlook: "सीजन और ऐतिहासिक उतार-चढ़ाव के आधार पर 3 महीने का मूल्य दृष्टिकोण",
                expectedPrice: "अपेक्षित मूल्य",
                monthLabel: "महीना",
                disclaimer: "*भविष्यवाणियां AI मॉडलिंग का उपयोग करके उत्पन्न की जाती हैं और इन्हें रणनीतिक मार्गदर्शन के रूप में उपयोग किया जाना चाहिए, वित्तीय निश्चितता के रूप में नहीं। बाजार की गतिशीलता तेजी से बदल सकती है।",
                trendAnalysis: "मूल्य रुझान विश्लेषण",
                topMarkets: "वर्तमान खोज के लिए शीर्ष 10 मण्डियां",
                liveData: "लाइव डेटा",
                latestUpdates: "नवीनतम अपडेट",
                viewAll: "सभी समाचार देखें",
                priceTrends: "मूल्य रुझान (अंतिम 7 दिन)",
                unit: "/ क्विंटल",
                noPrices: "कोई कीमत नहीं मिली।",
                noAlerts: "कोई हालिया अलर्ट नहीं",
                loading: "बाजार डेटा लोड हो रहा है...",
                error: "बाजार की कीमतें लोड करने में विफल।",
                note: "बाजार सूचना",
                today: "आज"
            },
            precision: {
                title: "सटीक खेती",
                subtitle: "मिट्टी के स्वास्थ्य की निगरानी करें, समय के साथ पोषक तत्वों (NPK) को ट्रैक करें, और अधिकतम उपज के लिए संसाधनों का अनुकूलन करें।",
                weather: "वास्तविक समय मौसम",
                weatherLocation: "वर्तमान स्थान",
                weatherPortal: "IMD आधिकारिक मौसम पोर्टल",
                officialData: "सभी भारतीय राज्यों और जिलों के लिए आधिकारिक डेटा",
                connectingImd: "IMD गेटवे से जुड़ रहा है...",
                cityForecast7Day: "7-दिवसीय शहर का पूर्वानुमान",
                today: "आज",
                distWarnings: "जिला चेतावनी",
                noWarning: "कोई चेतावनी नहीं",
                activeAlert: "सक्रिय अलर्ट जारी",
                telemetryPending: "जानकारी प्रतीक्षित है...",
                officialRainfall: "आधिकारिक वर्षा",
                dailyRecorded: "दैनिक रिकॉर्ड",
                weekly: "साप्ताहिक",
                category: "श्रेणी",
                sourceImd: "स्रोत: भारतीय मौसम विज्ञान विभाग (IMD) - डेटा केवल कृषि योजना उद्देश्यों के लिए प्रदान किया गया है।",
                aiInsights: "AI अंतर्दृष्टि और योजना",
                sowingWindow: "बुवाई की अवधि",
                avgTempLabel: "औसत तापमान",
                optimalConditions: "अधिकांश खरीफ/रबी फसलों के लिए अनुकूल परिस्थितियां।",
                stressDetected: "संवेदनशील पौधों के लिए परिस्थितियां तनावपूर्ण हो सकती हैं।",
                irrigationAdvice: "सिंचाई सलाह",
                waterNeeded: "तुरंत सिंचाई की सिफारिश की जाती है।",
                adequate: "मिट्टी की नमी पर्याप्त है। सिंचाई की आवश्यकता नहीं है।",
                cropRotation: "फसल चक्र",
                selectPrevCrop: "पिछली फसल चुनें",
                recNext: "अनुशंसित अगली फसल",
                smartPlanner: "3-दिवसीय स्मार्ट सिंचाई योजना",
                aiScheduled: "AI-निर्धारित",
                maxTemp: "अधिकतम तापमान",
                fullIrrigation: "पूर्ण सिंचाई",
                skipIrrigation: "सिंचाई रोकें",
                lightMist: "हल्की फुहार",
                precisionTip: "सटीक टिप",
                precisionTipDesc: "3-दिवसीय शड्यूल के आसपास अपनी सिंचाई की योजना बनाने से पानी की 25% तक बचत होती है।",
                soilMoisture: "सतह मिट्टी की नमी",
                soilTemp: "मिट्टी का तापमान (0cm)",
                satelliteEst: "उपग्रह अनुमान",
                stats: {
                    moisture: "औसत मिट्टी की नमी",
                    ph: "मिट्टी का pH स्तर",
                    npk: "N-P-K संतुलन",
                    health: "खेत का स्वास्थ्य"
                },
                charts: {
                    nutrients: "पोषक तत्व रुझान (N और P)",
                    moisture: "वास्तविक समय मिट्टी की नमी"
                },
                advice: {
                    healthy: "मिट्टी स्वस्थ लग रही है। वर्तमान प्रथाओं को बनाए रखें।",
                    lowN: "नाइट्रोजन कम है। 100 किलोग्राम/हेक्टेयर की दर से यूरिया (46% N) लगाने की सलाह दी जाती है।",
                    lowP: "फॉस्फोरस कम है। 50 किलोग्राम/हेक्टेयर की दर से डीएपी (डाई-अमोनियम फॉस्फेट) लगाएं।",
                    lowK: "पोटेशियम कम है। 60 किलोग्राम/हेक्टेयर की दर से एमओपी (म्यूरेट ऑफ पोटाश) लगाएं।",
                    analyzing: "मृदा संरचना का विश्लेषण किया जा रहा है...",
                    locationNotFound: "स्थान नहीं मिला। कृपया दूसरा शहर आजमाएं।",
                    detecting: "स्थान का पता लगा रहे हैं...",
                    yourLocation: "आपका स्थान",
                    enterMarketPrice: "अंतर्दृष्टि देखने के लिए कृपया कम से कम बाजार भाव दर्ज करें।",
                    analysisComplete: "AI विश्लेषण पूर्ण हुआ!"
                },
                rotationData: {
                    rice: { rec: "गेहूं, दलहन या सरसों", reason: "धान के खेतों में सामान्य कीट चक्रों को तोड़ता है और नाइट्रोजन बहाल करता है।" },
                    wheat: { rec: "दलहन (मूंग/उड़द) या मक्का", reason: "फलीदार पौधे नाइट्रोजन स्थिर करते हैं; मक्का विभिन्न मिट्टी क्षेत्रों का उपयोग करता है।" },
                    maize: { rec: "सोयाबीन या मूंगफली", reason: "मक्का जैसे भारी पोषक तत्व लेने वाली फसलों द्वारा कम किए गए पोषक तत्वों को फलियां फिर से भर देती हैं।" },
                    cotton: { rec: "गेहूं या ज्वार", reason: "जड़ के कीड़ों के चक्र को तोड़ें और मिट्टी की संरचना में सुधार करें।" },
                    sugarcane: { rec: "रतून या फलियां", reason: "फलियों के साथ अंतर-फसल मिट्टी की उर्वरता बनाए रखती है।" }
                },
                calculator: {
                    title: "उर्वरक गणक और निवेश योजना",
                    n: "नाइट्रोजन (N)",
                    p: "फॉस्फोरस (P)",
                    k: "पोटेशियम (K)",
                    btn: "सभी गणना करें",
                    result: "AI उर्वरक परिणाम",
                    investmentInputs: "निवेश योजना इनपुट",
                    area: "क्षेत्रफल (हे.)",
                    targetYield: "लक्ष्य उपज (T/HA)",
                    marketPrice: "बाजार भाव (₹/T)",
                    seedCost: "बीज लागत (₹)",
                    miscCost: "विविध लागत (₹)",
                    generateBtn: "AI विश्लेषण और अंतर्दृष्टि उत्पन्न करें",
                    processing: "AI मॉडल प्रक्रिया में है...",
                    download: "विश्लेषण रिपोर्ट डाउनलोड करें",
                    risk: "जोखिम",
                    plannedYield: "नियोजित उपज",
                    expectedRev: "अपेक्षित राजस्व",
                    inputCosts: "इनपुट लागत",
                    netProfit: "अनुमानित शुद्ध लाभ",
                    roi: "निवेश पर लाभ (ROI)",
                    detectingLoc: "स्थान का पता लगा रहे हैं...",
                    yourLocation: "आपका स्थान",
                    locNotFound: "स्थान नहीं मिला। कृपया दूसरा शहर आजमाएं।",
                    investmentInsights: "निवेश अंतर्दृष्टि",
                    low: "कम",
                    moderate: "मध्यम",
                    high: "उच्च",
                    tons: "टन",
                    analysisComplete: "AI विश्लेषण पूर्ण हुआ!",
                    enterMarketPrice: "अंतर्दृष्टि देखने के लिए कृपया कम से कम बाजार भाव दर्ज करें।",
                    plotSelected: 'प्लॉट "{name}" चुना गया। डेटा सिंक किया गया।',
                    cityPlaceholder: "शहर का नाम...",
                    temp: "तापमान",
                    humidity: "नमी",
                    wind: "हवा",
                    gpsNotice: "वास्तविक समय की जानकारी अधिकतम सटीकता के लिए आपके जीपीएस स्थान का उपयोग करके निकाली गई है।",
                    noData: "इस चयन के लिए कोई डेटा उपलब्ध नहीं है।",
                    day: "दिन",
                    issued: "जारी किया गया",
                    normal: "सामान्य",
                    next3Days: "अगले 3 दिन",
                    soilMoistureLabel: "मिट्टी की नमी",
                    rainForecast: "वर्षा पूर्वानुमान",
                    analyzingSoil: "मृदा संरचना का विश्लेषण किया जा रहा है...",
                    maintainPractices: "मिट्टी स्वस्थ लग रही है। वर्तमान प्रथाओं को बनाए रखें।",
                    lowN: "नाइट्रोजन कम है। 100 किलोग्राम/हेक्टेयर की दर से यूरिया (46% N) लगाने की सलाह दी जाती है।",
                    lowP: "फॉस्फोरस कम है। 50 किलोग्राम/हेक्टेयर की दर से डीएपी (डाई-अमोनियम फॉस्फेट) लगाएं।",
                    lowK: "पोटेशियम कम है। 60 किलोग्राम/हेक्टेयर की दर से एमओपी (म्यूरेट ऑफ पोटाश) लगाएं।",
                    crops: {
                        rice: "चावल",
                        wheat: "गेहूं",
                        maize: "मक्का",
                        cotton: "कपास",
                        sugarcane: "गन्ना"
                    },
                    rotation: {
                        rice: "गेहूं, दलहन या सरसों",
                        reasonRice: "धान के खेतों में सामान्य कीट चक्रों को तोड़ता है और नाइट्रोजन बहाल करता है।",
                        wheat: "दलहन (मूंग/उड़द) या मक्का",
                        reasonWheat: "फलीदार पौधे नाइट्रोजन स्थिर करते हैं; मक्का विभिन्न मिट्टी क्षेत्रों का उपयोग करता है।",
                        maize: "सोयाबीन या मूंगफली",
                        reasonMaize: "मक्का जैसे भारी पोषक तत्व लेने वाली फसलों द्वारा कम किए गए पोषक तत्वों को फलियां फिर से भर देती हैं।",
                        cotton: "गेहूं या ज्वार",
                        reasonCotton: "जड़ के कीड़ों के चक्र को तोड़ें और मिट्टी की संरचना में सुधार करें।",
                        sugarcane: "रतून या फलियां",
                        reasonSugarcane: "फलियों के साथ अंतर-फसल मिट्टी की उर्वरता बनाए रखती है।"
                    }
                }
            },
            analytics: {
                title: "विश्लेषण और जानकारी",
                subtitle: "मौसम के रुझान, उपज अनुमान और मिट्टी के स्वास्थ्य मेट्रिक्स की कल्पना करें",
                refresh: "डेटा रिफ्रेश करें",
                weatherTab: "मौसम के रुझान",
                yieldTab: "उपज भविष्यवाणी",
                soilTab: "मिट्टी का स्वास्थ्य",
                cropTab: "फसल सलाहकार",
                fertTab: "उर्वरक",
                diseaseTab: "रोग",
                avgTemp: "औसत तापमान",
                totalRain: "कुल वर्षा",
                avgYield: "औसत उपज",
                avgPH: "औसत मिट्टी pH",
                topDisease: "मुख्य रोग",
                topFert: "मुख्य उर्वरक",
                totalScans: "कुल स्कैन",
                yieldCount: "उपज अनुमान",
                soilCount: "मिट्टी परीक्षण",
                fertHistory: "उर्वरक लॉग",
                diseaseScans: "रोग स्कैन",
                charts: {
                    temp: "तापमान (°C)",
                    humidity: "नमी (%)",
                    precipitation: "वर्षा (mm)",
                    rainChance: "बारिश की संभावना (%)",
                    wind: "अधिकतम हवा (km/h)",
                    uv: "UV सूचकांक",
                    predictedYield: "अनुमानित उपज (टन)",
                    correctedYield: "संशोधित उपज (टन)",
                    cropDist: "फसल वितरण",
                    yieldSeason: "मौसम के अनुसार उपज",
                    avgYieldLabel: "औसत उपज (टन)",
                    soilComposition: "मिट्टी पोषक तत्व संरचना",
                    phosphorus: "फॉस्फोरस (P)",
                    potassium: "पोटेशियम (K)",
                    ph: "pH स्तर",
                    kharif: "खरीफ",
                    rabi: "रबी",
                    zaid: "जायद",
                    whole: "पूरा साल",
                    healthy: "स्वस्थ",
                    latestTest: "नवीनतम परीक्षण",
                    average: "औसत",
                    npkTrend: "N-P-K रुझान विश्लेषण",
                    phDist: "pH स्तर वितरण",
                    cropRecs: "फसल सिफारिशें",
                    fertUsage: "उर्वरक उपयोग",
                    fertTimeline: "उर्वरक इतिहास",
                    nitrogenReq: "नाइट्रोजन स्तर (अनुरोधित)",
                    diseasePrev: "रोग का प्रसार",
                    confidenceTime: "पहचान सटीकता (%)",
                    testNum: "परीक्षण #",
                    scanNum: "स्कैन #",
                    cropNum: "फसल #"
                },
                empty: {
                    weather: "कोई मौसम डेटा नहीं",
                    weatherDesc: "लोड होने के बाद मौसम का डेटा यहां दिखाई देगा।",
                    yield: "कोई उपज डेटा नहीं",
                    yieldDesc: "विश्लेषण देखने के लिए उपज अनुमान पेज पर उपज का अनुमान लगाएं।",
                    soil: "कोई मिट्टी डेटा नहीं",
                    soilDesc: "मिट्टी विश्लेषण देखने के लिए फसल सलाहकार पेज पर फसल सिफारिशें प्राप्त करें।",
                    fert: "कोई उर्वरक डेटा नहीं",
                    fertDesc: "विश्लेषण देखने के लिए उर्वरक सलाहकार पेज पर उर्वरक सिफारिशें प्राप्त करें।",
                    disease: "कोई रोग डेटा नहीं",
                    diseaseDesc: "स्कैन इतिहास देखने के लिए रोग पहचान उपकरण का उपयोग करें।"
                }
            },
            plots: {
                title: "मेरे खेत के",
                titleAccent: "प्लॉट",
                subtitle: "सटीकता के साथ अपने खेतों का प्रबंधन और निगरानी करें",
                stats: {
                    total: "कुल प्लॉट",
                    area: "कुल क्षेत्रफल",
                    crops: "फसलें",
                    unit: "हे."
                },
                card: {
                    area: "क्षेत्रफल",
                    soilType: "मिट्टी का प्रकार",
                    unknown: "अज्ञात",
                    noDesc: "इस खेत के लिए कोई विवरण नहीं दिया गया है।",
                    ha: "हे."
                },
                empty: {
                    loading: "आपके खेत लोड हो रहे हैं...",
                    title: "कोई प्लॉट नहीं मिला",
                    desc: "सटीक ट्रैकिंग और मिट्टी विश्लेषण शुरू करने के लिए अपना पहला खेत जोड़ें।",
                    btn: "पहला प्लॉट पंजीकृत करें"
                },
                modal: {
                    refine: "प्लॉट सुधारें",
                    register: "नया प्लॉट पंजीकृत करें",
                    systemRegistry: "क्रिशयंत्र प्रेसिजन सिस्टम",
                    labels: {
                        name: "प्लॉट की पहचान *",
                        area: "कुल क्षेत्रफल (हेक्टेयर) *",
                        location: "भौगोलिक स्थिति *",
                        soil: "मिट्टी की संरचना",
                        crop: "मुख्य फसल / किस्म",
                        notes: "तकनीकी नोट्स"
                    },
                    placeholders: {
                        name: "जैसे: उत्तर रिज फील्ड",
                        area: "जैसे: 2.5",
                        location: "गांव, जिला या जीपीएस",
                        soil: "जैसे: काली मिट्टी, जलोढ़",
                        crop: "जैसे: बासमती चावल",
                        notes: "कोई विशेष विशेषताएं..."
                    },
                    analysisLabel: "विश्लेषण इनपुट:",
                    tabs: {
                        basic: "बुनियादी",
                        crop: "फसल",
                        yield: "उपज",
                        fertilizer: "उर्वरक",
                        disease: "रोग"
                    }
                },
                actions: {
                    abort: "रद्द करें",
                    commit: "अपडेट करें",
                    register: "सिस्टम रजिस्ट्री"
                },
                soilTypes: {
                    alluvial: "जलोढ़",
                    black: "काली",
                    red: "लाल",
                    laterite: "लैटेराइट",
                    desert: "रेगिस्तानी",
                    mountain: "पर्वतीय",
                    other: "अन्य",
                    unknown: "अज्ञात"
                },
                alerts: {
                    updated: "प्लॉट सफलतापूर्वक अपडेट किया गया",
                    created: "नया प्लॉट सफलतापूर्वक जोड़ा गया",
                    deleted: "प्लॉट हटा दिया गया",
                    failed: "ऑपरेशन विफल रहा",
                    deleteConfirm: "क्या आप वाकई इस प्लॉट को हटाना चाहते हैं? इससे जुड़ा सारा ऐतिहासिक डेटा बना रहेगा लेकिन अब यह किसी प्लॉट से लिंक नहीं होगा।"
                }
            },
            settings: {
                title: "सेटिंग्स",
                subtitle: "अपने कृषियंत्र अनुभव को अनुकूलित करें",
                sections: {
                    appearance: "Appearance",
                    location: "स्थान",
                    security: "सुरक्षा",
                    privacy: "डेटा और गोपनीयता",
                    notifications: "सूचनाएं",
                    support: "सहायता और समर्थन",
                    advanced: "उन्नत और सुरक्षा"
                },
                labels: {
                    darkMode: "डार्क मोड",
                    darkDesc: "वर्तमान में डार्क थीम का उपयोग कर रहे हैं",
                    lightDesc: "वर्तमान में लाइट थीम का उपयोग कर रहे हैं",
                    tempUnit: "तापमान इकाई",
                    tempDesc: "मौसम प्रदर्शन में उपयोग की जाती है",
                    appLang: "ऐप की भाषा",
                    langDesc: "अपनी पसंदीदा भाषा चुनें",
                    autoLoc: "स्वचालित स्थान पहचान",
                    autoLocDesc: "मौसम और खेती डेटा के लिए ब्राउज़र जियोलोकेशन का उपयोग करें",
                    defLoc: "डिफ़ॉल्ट स्थान",
                    changePass: "पासवर्ड बदलें",
                    passDesc: "अपना खाता पासवर्ड अपडेट करें",
                    twoFactor: "टू-फैक्टर ऑथेंटिकेशन",
                    twoFactorDesc: "सक्रिय — सुरक्षा की अतिरिक्त परत",
                    twoFactorOff: "अक्षम — अतिरिक्त सुरक्षा के लिए सक्षम करें",
                    loginNotif: "लॉगिन सूचनाएं",
                    loginNotifDesc: "नए लॉगिन के लिए ईमेल अलर्ट प्राप्त करें",
                    permGuide: "अनुमति मार्गदर्शिका",
                    permDesc: "हम कैमरा और स्थान का उपयोग कैसे करते हैं",
                    weatherAlerts: "मौसम अलर्ट",
                    weatherDesc: "गंभीर मौसम के बारे में सूचना प्राप्त करें",
                    marketUpdates: "बाजार अपडेट",
                    marketDesc: "फसल मूल्य परिवर्तन सूचनाएं",
                    cropReminders: "फसल अनुस्मारक",
                    cropDesc: "मौसमी खेती अनुस्मारक",
                    contact: "सहायता से संपर्क करें",
                    contactDesc: "हमारी टीम से सहायता प्राप्त करें",
                    faq: "सामान्य प्रश्न (FAQ)",
                    faqDesc: "अक्सर पूछे जाने वाले प्रश्न",
                    privacy: "गोपनीयता नीति",
                    privacyDesc: "हम आपके डेटा को कैसे संभालते हैं",
                    version: "ऐप संस्करण",
                    reset: "सभी सेटिंग्स रीसेट करें",
                    resetDesc: "डिफ़ॉल्ट प्राथमिकताओं को पुनर्स्थापित करें",
                    delete: "खाता हटाएं",
                    deleteDesc: "स्थायी रूप से अपना खाता और डेटा हटा दें"
                },
                actions: {
                    update: "अपडेट करें",
                    hide: "छिपाएं",
                    show: "दिखाएं"
                },
                placeholders: {
                    currentPass: "वर्तमान पासवर्ड",
                    newPass: "नया पासवर्ड",
                    confirmPass: "नए पासवर्ड की पुष्टि करें"
                }
            },
            activity: {
                title: "मेरी गतिविधि",
                subtitle: "अपने खेती के इतिहास और AI अनुमानों को ट्रैक करें।",
                tabs: {
                    crop: "फसलें",
                    yield: "उपज",
                    fertilizer: "उर्वरक",
                    disease: "रोग"
                },
                soil: {
                    recommended: "अनुशंसित फसल",
                    temp: "तापमान:",
                    humidity: "आर्द्रता:",
                    ph: "pH:",
                    rain: "वर्षा:"
                },
                yield: {
                    predicted: "अनुमानित उपज",
                    crop: "फसल:",
                    location: "स्थान:",
                    season: "मौसम:",
                    area: "क्षेत्रफल:"
                },
                fertilizer: {
                    recommended: "अनुशंसिट उर्वरक",
                    moisture: "नमी:"
                },
                disease: {
                    title: "रोग पहचान",
                    confidence: "विश्वास:",
                    treatment: "उपचार",
                    noTreatment: "कोई उपचार जानकारी उपलब्ध नहीं है",
                    showImg: "छवि दिखाएं",
                    hideImg: "छवि छिपाएं"
                },
                empty: {
                    title: "कोई {type} इतिहास नहीं",
                    desc: "इस श्रेणी के लिए कोई रिकॉर्ड नहीं मिला।",
                    tryNow: "अभी प्रयास करें"
                },
                download: "रिपोर्ट डाउनलोड करें",
                loading: "गतिविधि लॉग संकलित किए जा रहे हैं..."
            },
            footer: {
                description: "अत्याधुनिक हाइब्रिड मशीन लर्निंग फ्रेमवर्क के साथ वैश्विक कृषि को सशक्त बनाना। पारंपरिक खेती को पूर्वानुमेय, टिकाऊ सटीक परिसंपत्ति प्रबंधन में बदलना।",
                quickLinks: "क्विक लिंक्स",
                aiModules: "AI इंजन मॉड्यूल",
                getInTouch: "संपर्क करें",
                address: "कृषियंत्र एआई लैब्स\nएलपीयू, फगवाड़ा, पंजाब, भारत",
                rights: "सर्वाधिकार सुरक्षित।",
                privacyPolicy: "गोपनीयता नीति",
                terms: "सेवा की शर्तें",
                dataSafety: "डेटा सुरक्षा",
                targetAudience: "लक्षित दर्शक",
                links: {
                    dashboard: "डैशबोर्ड",
                    myPlots: "मेरे खेत",
                    precisionFarming: "सटीक खेती",
                    marketInsights: "बाजार भाव",
                    analytics: "विश्लेषण",
                    cropAdvisor: "फसल सिफारिश",
                    yieldPredictor: "उपज अनुमान",
                    fertilizerAdvisor: "उर्वरक तर्क",
                    diseaseDetection: "पौध रोग सीएनएन"
                }
            }
        }
    };

    const t = (section, key) => {
        try {
            // Handle nested keys like 'dashboard.cards.iot.title'
            if (!key) return translations[language][section]; // Return whole object if no key
            return translations[language][section][key] || key;
        } catch (e) {
            return key || section;
        }
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, translations: translations[language] }}>
            {children}
        </LanguageContext.Provider>
    );
};
