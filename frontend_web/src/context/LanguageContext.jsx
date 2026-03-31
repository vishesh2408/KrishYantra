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
                myPlots: "My Plots",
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
                adminDashboard: "Admin Dashboard"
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
                    activity: { title: "My Activity", desc: "View your past recommendations and yields." }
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
                    select: "Select"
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
                    confidence: "Confidence:"
                }
            },
            market: {
                title: "Market Insights",
                subtitle: "Real-time mandi prices and agricultural trends.",
                searchPlaceholder: "Search crop or market...",
                filter: "Filter",
                latestUpdates: "Latest Updates",
                viewAll: "View All News",
                priceTrends: "Price Trends (Last 7 Days)",
                unit: "/ Qt",
                noPrices: "No prices found."
            },
            precision: {
                title: "Precision Farming",
                subtitle: "Monitor soil health, track nutrient levels over time, and use data to optimize your resource usage for maximum yield.",
                weather: "Real-time Weather",
                weatherLocation: "Current Location",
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
                calculator: {
                    title: "Fertilizer Calculator",
                    n: "Nitrogen (N)",
                    p: "Phosphorus (P)",
                    k: "Potassium (K)",
                    btn: "Get Recommendation",
                    result: "Recommended Action"
                },
                history: {
                    title: "Recent Soil Test Reports",
                    viewAll: "View All History",
                    headers: {
                        date: "Date",
                        id: "Field ID",
                        n: "N",
                        p: "P",
                        k: "K",
                        ph: "pH",
                        status: "Status"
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
                avgTemp: "Avg Temperature",
                totalRain: "Total Rainfall",
                avgYield: "Avg Yield",
                avgPH: "Avg Soil pH",
                yieldCount: "Yield Predictions",
                soilCount: "Soil Tests"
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
                adminDashboard: "एडमिन डेशबोर्ड"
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
                    activity: { title: "मेरी गतिविधि", desc: "अपनी पिछली सिफारिशें और उपज देखें।" }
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
                    select: "चुनें"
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
                    confidence: "विश्वास:"
                }
            },
            market: {
                title: "बाजार भाव",
                subtitle: "वास्तविक समय मंडी कीमतें और कृषि रुझान।",
                searchPlaceholder: "फसल या बाजार खोजें...",
                filter: "फ़िल्टर",
                latestUpdates: "नवीनतम अपडेट",
                viewAll: "सभी समाचार देखें",
                priceTrends: "मूल्य रुझान (अंतिम 7 दिन)",
                unit: "/ क्विंटल",
                noPrices: "कोई कीमत नहीं मिली।"
            },
            precision: {
                title: "सटीक खेती",
                subtitle: "मिट्टी के स्वास्थ्य की निगरानी करें, समय के साथ पोषक तत्वों (NPK) को ट्रैक करें, और अधिकतम उपज के लिए संसाधनों का अनुकूलन करें।",
                weather: "वास्तविक समय मौसम",
                weatherLocation: "वर्तमान स्थान",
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
                calculator: {
                    title: "उर्वरक गणक",
                    n: "नाइट्रोजन (N)",
                    p: "फॉस्फोरस (P)",
                    k: "पोटेशियम (K)",
                    btn: "सिफारिश प्राप्त करें",
                    result: "सुझाई गई क्रिया"
                },
                history: {
                    title: "हालिया मृदा परीक्षण रिपोर्ट",
                    viewAll: "पूरा इतिहास देखें",
                    headers: {
                        date: "तारीख",
                        id: "खेत ID",
                        n: "N",
                        p: "P",
                        k: "K",
                        ph: "pH",
                        status: "स्थिति"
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
                avgTemp: "औसत तापमान",
                totalRain: "कुल वर्षा",
                avgYield: "औसत उपज",
                avgPH: "औसत मिट्टी pH",
                yieldCount: "उपज अनुमान",
                soilCount: "मिट्टी परीक्षण"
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
