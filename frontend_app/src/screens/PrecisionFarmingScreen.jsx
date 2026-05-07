import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Sprout, Droplets, Thermometer, Wind, CloudRain, CheckCircle, Activity, Layers, Edit2, Search, X, Repeat, Calendar, MapPin, ChevronDown, Download, TrendingUp, BarChart3, Info } from 'lucide-react-native';
import { usePdf } from '../context/PdfContext';
import AuthContext from '../features/auth/context/AuthContext';
import plotService from '../services/plotService';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { API_URL, ENV } from '../config';

import { usePlotContext } from '../context/PlotContext';
import Dropdown from '../components/common/Dropdown';
import PlotDropdown from '../components/common/PlotDropdown';

// Rotation Logic (Moved to translations, but we'll map for UI)
// We'll use translations.precision.rotation instead

const IMD_STATES = {
    "1": "TELANGANA", "2": "ANDHRA PRADESH", "3": "HIMACHAL PRADESH", "4": "KERALA", "5": "UTTAR PRADESH",
    "6": "MEGHALAYA", "7": "DELHI", "8": "RAJASTHAN", "9": "GUJARAT", "10": "ODISHA", "11": "BIHAR",
    "12": "CHHATTISGARH", "13": "KARNATAKA", "14": "MIZORAM", "15": "JHARKHAND", "16": "TRIPURA",
    "17": "CHANDIGARH", "18": "JAMMU & KASHMIR", "19": "GOA", "20": "SIKKIM", "21": "MAHARASHTRA",
    "22": "HARYANA", "23": "LADAKH", "24": "ASSAM", "25": "TAMIL NADU", "26": "WEST BENGAL",
    "27": "MADHYA PRADESH", "28": "ARUNACHAL PRADESH", "29": "LAKSHADWEEP", "30": "MANIPUR",
    "31": "UTTAKHAND", "32": "NAGALAND", "33": "PUDUCHERRY", "34": "PUNJAB", "35": "ANDAMAN & NICOBAR",
    "36": "DAMAN & DIU"
};

const POPULAR_CITIES = [
    { id: "42182", name: "New Delhi" }, { id: "43295", name: "Mumbai" }, { id: "43279", name: "Chennai" },
    { id: "42704", name: "Kolkata" }, { id: "43245", name: "Bangalore" }, { id: "43128", name: "Hyderabad" },
    { id: "42348", name: "Jaipur" }, { id: "42339", name: "Ahmedabad" }, { id: "43063", name: "Pune" },
    { id: "42101", name: "Ludhiana" }, { id: "42181", name: "Gurugram" }, { id: "42754", name: "Indore" },
    { id: "43150", name: "Visakhapatnam" }
];

const PrecisionFarmingScreen = ({ navigation }) => {
    const { token } = useContext(AuthContext);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { translations, language } = useLanguage();
    const { downloadReport } = usePdf();

    const { plots, selectedPlotId } = usePlotContext();

    const t = useMemo(() => translations || {}, [translations]);
    const tp = useMemo(() => translations?.precision || {}, [translations?.precision]);
    const [loading, setLoading] = useState(false);
    const [weatherData, setWeatherData] = useState(null);
    const [locationName, setLocationName] = useState(tp.defaultLoc || 'Phagwara, IN');
    const [result, setResult] = useState(null);

    // Search Location
    const [isEditingLoc, setIsEditingLoc] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [selectedPrevCrop, setSelectedPrevCrop] = useState('');

    // Fertilizer Calculator State (Transferred to separate screen)
    // const [calcValues, setCalcValues] = useState({ n: '', p: '', k: '' });
    // const [recommendation, setRecommendation] = useState(null);

    // IMD Official States
    const [selectedImdStateId, setSelectedImdStateId] = useState('7'); // Delhi
    const [selectedImdCityId, setSelectedImdCityId] = useState('42182');
    const [imdData, setImdData] = useState({ city: null, nowcast: null, warnings: null, rainfall: null, loading: false });

    const [selectedPrevCropKey, setSelectedPrevCropKey] = useState('');

    // --- Fertilizer & Investment Calculator ---
    const [calcValues, setCalcValues] = useState({ 
        n: '', p: '', k: '', crop: '', 
        marketPrice: '', seedCost: '', otherCosts: '', 
        area: '0.1', targetYield: '' 
    });
    const [isCalculating, setIsCalculating] = useState(false);
    const [recommendation, setRecommendation] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] = useState('fertilizer'); // 'fertilizer' or 'investment'

    const handlePlotSelectForCalc = useCallback((plotId) => {
        if (!plotId) {
            setCalcValues(prev => {
                if (!prev.n && !prev.p && !prev.k) return prev;
                return { ...prev, n: '', p: '', k: '' };
            });
            return;
        }
        
        const plot = plots.find(p => (p._id || p.id) === plotId);
        if (plot) {
            const nVal = (plot.fertilizer?.nitrogen ?? plot.crop?.nitrogen ?? plot.nitrogen ?? '').toString();
            const pVal = (plot.fertilizer?.phosphorus ?? plot.crop?.phosphorus ?? plot.phosphorus ?? '').toString();
            const kVal = (plot.fertilizer?.potassium ?? plot.crop?.potassium ?? plot.potassium ?? '').toString();

            setCalcValues(prev => {
                // Prevent redundant state updates which can trigger layout jumps
                if (prev.n === nVal && prev.p === pVal && prev.k === kVal) return prev;
                return { ...prev, n: nVal, p: pVal, k: kVal };
            });
            showToast(tp.plotSynced || "NPK Data Synced", 'info');
        }
    }, [plots, tp, showToast]);

    // Auto-sync when plot is selected globally
    useEffect(() => {
        if (selectedPlotId) {
            handlePlotSelectForCalc(selectedPlotId);
        }
    }, [selectedPlotId, handlePlotSelectForCalc]);

    const handleCalcRecommendation = useCallback(() => {
        const { n, p, k } = calcValues;
        if (n === '' || p === '' || k === '') {
            showToast(tp.fillNpk || "Please fill N-P-K values first.", 'info');
            return;
        }

        let rec = tp.advice?.healthy || "Soil seems healthy. Maintain current practices.";
        if (Number(n) < 50) rec = tp.advice?.lowN || "Nitrogen is low. Recommend applying Urea (46% N) at 100 kg/ha.";
        else if (Number(p) < 30) rec = tp.advice?.lowP || "Phosphorus is low. Apply DAP (Di-ammonium Phosphate) at 50 kg/ha.";
        else if (Number(k) < 30) rec = tp.advice?.lowK || "Potassium is low. Apply MOP (Muriate of Potash) at 60 kg/ha.";

        setRecommendation(rec);
        setModalType('fertilizer');
        setModalVisible(true);
    }, [calcValues, tp, showToast]);

    const runFullAnalysis = () => {
        if (calcValues.marketPrice === '') {
            showToast(tp.enterMarketPrice || "Please enter Market Price for insights.", 'info');
            return;
        }
        setIsCalculating(true);
        setTimeout(() => {
            setIsCalculating(false);
            showToast(tp.analysisComplete || "AI Analysis Complete!", 'success');
        }, 1500);
    };

    const investmentPlan = useMemo(() => {
        const { n, p, k, marketPrice, seedCost, otherCosts, area, targetYield } = calcValues;
        
        // Only return null if the market price is strictly empty
        if (marketPrice === null || marketPrice === undefined || marketPrice === '') return null;

        const numArea = Number(area || 1);
        const baseYield = targetYield ? Number(targetYield) : ((Number(n || 50) + Number(p || 30) + Number(k || 30)) / 10);
        const totalYield = baseYield * numArea;
        const revenue = totalYield * Number(marketPrice);
        const totalCost = Number(seedCost || 0) + Number(otherCosts || 0) + (totalYield * 200);
        const profit = revenue - totalCost;
        
        let risk = t.common?.low || 'Low';
        if (profit < 10000) risk = t.common?.high || 'High';
        else if (profit < 50000) risk = t.common?.moderate || 'Moderate';

        return {
            yield: `${totalYield.toFixed(2)} ${tp.tons || 'Tons'}`,
            revenue: `₹${revenue.toLocaleString()}`,
            cost: `₹${totalCost.toLocaleString()}`,
            profit: `₹${Math.abs(profit).toLocaleString()}`,
            isLoss: profit < 0,
            risk,
            roi: totalCost > 0 ? ((profit / totalCost) * 100).toFixed(1) : '0'
        };
    }, [calcValues, tp, t.common]);

    // Lists
    const rotationOptions = useMemo(() => {
        if (!tp.rotation) return [];
        return Object.keys(tp.rotation).map(key => ({
            key,
            name: tp.rotation[key].name
        }));
    }, [tp.rotation]);

    useEffect(() => {
        fetchWeather(31.226, 75.772);
    }, [fetchWeather]);

    const fetchWeather = useCallback(async (lat, lon) => {
        try {
            const res = await fetch(`${ENV.WEATHER_API_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,soil_temperature_0cm,soil_moisture_0_to_1cm&daily=temperature_2m_max,temperature_2m_min,rain_sum&timezone=auto`);
            const data = await res.json();
            setWeatherData(data);
        } catch (e) {
            console.error("Weather Error", e);
        }
    }, []);

    const handleSearchLocation = useCallback(async () => {
        if (!searchQuery.trim()) return;
        setLoading(true);
        try {
            const res = await fetch(`${ENV.GEOCODING_API_URL}?name=${searchQuery}&count=1&language=en&format=json`);
            const data = await res.json();
            if (data.results && data.results.length > 0) {
                const loc = data.results[0];
                await fetchWeather(loc.latitude, loc.longitude);
                setLocationName(`${loc.name}, ${loc.country_code}`);
                setIsEditingLoc(false);
                setSearchQuery('');
            } else {
                showToast(tp.locNotFound || "Location not found.", 'error');
            }
        } catch (e) {
            showToast(tp.searchFailed || "Search failed.", 'error');
        } finally {
            setLoading(false);
        }
    }, [searchQuery, fetchWeather, showToast, tp]);

    // handleCalculateFertilizer Transferred to FertilizerPredictionScreen.jsx



    const fetchImdData = useCallback(async () => {
        setImdData(prev => ({ ...prev, loading: true }));
        try {
            const [cityRes, nowcastRes, warnRes, rainRes] = await Promise.all([
                fetch(`${API_URL}/imd/city-weather?id=${selectedImdCityId}`).then(r => r.json()),
                fetch(`${API_URL}/imd/nowcast?id=${selectedImdStateId}`).then(r => r.json()),
                fetch(`${API_URL}/imd/warnings?id=${selectedImdStateId}`).then(r => r.json()),
                fetch(`${API_URL}/imd/rainfall?id=${selectedImdStateId}`).then(r => r.json()),
            ]);

            setImdData({
                city: cityRes.data,
                nowcast: nowcastRes.data,
                warnings: warnRes.data,
                rainfall: rainRes.data,
                loading: false
            });
        } catch (error) {
            console.error("IMD Fetch Error", error);
            setImdData(prev => ({ ...prev, loading: false }));
        }
    }, [selectedImdStateId, selectedImdCityId]);

    useEffect(() => {
        fetchImdData();
    }, [selectedImdStateId, selectedImdCityId, fetchImdData]);

    const sowingInsight = useMemo(() => {
        if (!weatherData) return null;
        const avgTemp = Math.round((weatherData.daily.temperature_2m_max[0] + weatherData.daily.temperature_2m_min[0]) / 2);
        const isOptimal = weatherData.daily.temperature_2m_max[0] > 15 && weatherData.daily.temperature_2m_max[0] < 35;
        return { avgTemp, isOptimal };
    }, [weatherData]);

    const irrigationInsight = useMemo(() => {
        if (!weatherData) return null;
        const soilMoisture = weatherData.current.soil_moisture_0_to_1cm;
        const rainSum = weatherData.daily.rain_sum[0];
        const isDry = soilMoisture < 0.3 && rainSum < 2;

        const schedule = weatherData.daily.time.slice(0, 3).map((date, i) => {
            const temp = weatherData.daily.temperature_2m_max[i];
            const rain = weatherData.daily.rain_sum[i];
            const needsWater = temp > 28 && rain < 1;
            
            const advice = needsWater 
                ? (tp.adviceLabels?.full || 'Full Irrigation') 
                : (rain > 5 ? (tp.adviceLabels?.skip || 'Skip') : (tp.adviceLabels?.light || 'Light Mist'));

            return {
                date: new Date(date).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short', day: 'numeric' }),
                temp,
                rain,
                advice,
                status: needsWater ? 'critical' : (rain > 5 ? 'safe' : 'neutral')
            };
        });

        return { soilMoisture, rainSum, isDry, schedule };
    }, [weatherData, tp.adviceLabels, language]);

    const irrigationSchedule = irrigationInsight?.schedule || [];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    {tp.title?.split(' ')[0] || 'Precision'}{' '}
                    <Text style={{ color: '#059669' }}>{tp.title?.split(' ').slice(1).join(' ') || 'Farming'}</Text>
                </Text>
            </View>

            <View style={[styles.descriptionSection, { backgroundColor: colors.surface }]}>
                <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>{tp.desc || 'Monitor soil health & moisture'}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {weatherData && (
                    <View style={[styles.weatherCard, { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: 16 }]}>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.weatherLocLabel, { color: colors.textSecondary }]}>{tp.currentLoc || "Current Location"}</Text>
                            {isEditingLoc ? (
                                <View style={[styles.searchBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                    <TextInput
                                        autoFocus
                                        style={[styles.searchInput, { color: colors.text }]}
                                        placeholder={tp.searchCity || "City..."}
                                        placeholderTextColor={colors.textSecondary}
                                        value={searchQuery}
                                        onChangeText={setSearchQuery}
                                        onSubmitEditing={handleSearchLocation}
                                    />
                                    <TouchableOpacity onPress={handleSearchLocation}>
                                        <Search size={18} color="#059669" />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => setIsEditingLoc(false)}>
                                        <X size={18} color="#EF4444" />
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <TouchableOpacity style={styles.locRow} onPress={() => setIsEditingLoc(true)}>
                                    <Text style={[styles.weatherLocText, { color: colors.text }]}>{locationName}</Text>
                                    <Edit2 size={14} color={colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <View style={styles.weatherStatsRow}>
                            <View style={styles.weatherStatItem}>
                                <Thermometer size={16} color="#F59E0B" />
                                <View>
                                    <Text style={[styles.weatherStatVal, { color: colors.text }]}>{weatherData.current.temperature_2m}°C</Text>
                                    <Text style={[styles.weatherStatLabel, { color: colors.textSecondary }]}>{tp.temp || "Temp"}</Text>
                                </View>
                            </View>
                            <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />
                            <View style={styles.weatherStatItem}>
                                <Droplets size={16} color="#3B82F6" />
                                <View>
                                    <Text style={[styles.weatherStatVal, { color: colors.text }]}>{weatherData.current.relative_humidity_2m}%</Text>
                                    <Text style={[styles.weatherStatLabel, { color: colors.textSecondary }]}>{tp.humidity || "Humidity"}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                )}
                {/* 1. Official IMD Portal */}
                <View style={[styles.imdPortalContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.imdPortalHeader, { backgroundColor: '#059669' }]}>
                        <View>
                            <Text style={styles.imdPortalTitle}>{tp.weatherPortal || 'IMD Official Weather Portal'}</Text>
                            <Text style={styles.imdPortalSubtitle}>{tp.officialData || 'Official Data for all Indian States & Districts'}</Text>
                        </View>
                    </View>

                    <View style={styles.imdSelectorContainer}>
                        <View style={{ flex: 1 }}>
                            <Dropdown
                                label={t.yieldPredictor?.stateLabel || "State"}
                                value={IMD_STATES[selectedImdStateId]}
                                options={Object.values(IMD_STATES)}
                                onSelect={(val) => {
                                    const id = Object.keys(IMD_STATES).find(k => IMD_STATES[k] === val);
                                    setSelectedImdStateId(id);
                                }}
                            />
                        </View>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                            <Dropdown
                                label={t.forms?.yield?.district || "City"}
                                value={POPULAR_CITIES.find(c => c.id === selectedImdCityId)?.name}
                                options={POPULAR_CITIES.map(c => c.name)}
                                onSelect={(val) => {
                                    const id = POPULAR_CITIES.find(c => c.name === val)?.id;
                                    setSelectedImdCityId(id);
                                }}
                            />
                        </View>
                    </View>

                    {imdData.loading ? (
                        <ActivityIndicator color="#059669" style={{ marginVertical: 20 }} />
                    ) : (
                        <View style={styles.imdDataGridSpec}>
                            {/* Warnings Card */}
                            <View style={[styles.imdCardSpec, { backgroundColor: isDark ? '#332301' : '#FFFBEB', borderColor: isDark ? '#F59E0B' : '#FEF3C7' }]}>
                                <Text style={[styles.imdCardTitleSpec, { color: colors.text }]}>{tp.imdWarnings || "IMD Warnings"}</Text>
                                <View style={[styles.miniBadgeSpec, { backgroundColor: imdData.warnings?.[0]?.Day1_Color === '1' ? '#FEE2E2' : '#D1FAE5' }]}>
                                    <Text style={[styles.miniBadgeTextSpec, { color: imdData.warnings?.[0]?.Day1_Color === '1' ? '#B91C1C' : '#047857' }]}>
                                        {imdData.warnings?.[0]?.Day_1 === '1' ? (tp.noWarning || 'No Warning') : (tp.alertIssued || 'Alert Issued')}
                                    </Text>
                                </View>
                                <Text style={[styles.imdSubTextSpec, { color: colors.textSecondary }]}>{tp.issued || 'Issued'}: {imdData.warnings?.[0]?.Date || 'N/A'}</Text>
                            </View>

                            {/* Rainfall Card */}
                            <View style={[styles.imdCardSpec, { backgroundColor: isDark ? '#172554' : '#EFF6FF', borderColor: isDark ? '#3B82F6' : '#DBEAFE' }]}>
                                <Text style={[styles.imdCardTitleSpec, { color: colors.text }]}>{tp.rainfallStats || "Rainfall Stats"}</Text>
                                <Text style={styles.imdRainValSpec}>{imdData.rainfall?.Daily_Actual || '0.0'} mm</Text>
                                <Text style={[styles.imdSubTextSpec, { color: colors.textSecondary }]}>{tp.dailyRecorded || "Daily Recorded"}</Text>
                            </View>
                        </View>
                    )}

                    {imdData.city && (
                        <View style={[styles.imdForecastCardFull, { borderTopColor: colors.border }]}>
                            <Text style={[styles.imdForecastTitle, { color: colors.text }]}>{tp.fiveDayForecast || "5-Day Official Forecast"}</Text>
                            <View style={[styles.imdForecastMain, { backgroundColor: colors.inputBg }]}>
                                <Text style={[styles.imdTodayTag, { color: colors.textSecondary }]}>{tp.todayOutlook || "Today's Outlook"}</Text>
                                <Text style={[styles.imdTodayForecastText, { color: colors.text }]}>{imdData.city[0]?.Todays_Forecast}</Text>
                                <View style={styles.imdTodayTempsRow}>
                                    <Text style={[styles.tempHigh, { color: '#EA580C' }]}>{tp.high || "High"}: {imdData.city[0]?.Todays_Forecast_Max_Temp}°</Text>
                                    <Text style={[styles.tempLow, { color: '#2563EB' }]}>{tp.low || "Low"}: {imdData.city[0]?.Todays_Forecast_Min_temp}°</Text>
                                </View>
                            </View>
                            <View style={styles.imdForecastSmallRow}>
                                {[2, 3, 4, 5].map(day => (
                                    <View key={day} style={[styles.imdSmallDay, { backgroundColor: colors.inputBg }]}>
                                        <Text style={[styles.imdSmallDayLabel, { color: colors.textSecondary }]}>{tp.dayLabel || "Day"} {day}</Text>
                                        <Text style={[styles.imdSmallDayTemp, { color: colors.text }]}>{imdData.city[0]?.[`Day_${day}_Max_Temp`]}°</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}
                </View>

                {/* 2. AI Insights & Planning (3 Cards) */}
                <Text style={[styles.sectionTitle, { marginTop: 24, color: colors.text }]}>{tp.aiInsights || 'AI Insights & Planning'}</Text>
                <View style={styles.insightsCardRowFull}>
                    {/* Sowing Window Card */}
                    <View style={[styles.insightFullCardSpec, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.insightHeaderSpec}>
                            <View style={[styles.insightIconBoxSpec, { backgroundColor: isDark ? '#1e3a8a' : '#DBEAFE' }]}>
                                <Calendar size={18} color={isDark ? '#60a5fa' : '#2563EB'} />
                            </View>
                            <Text style={[styles.insightCardTitleSpec, { color: colors.text }]}>{tp.sowingWindow || 'Sowing Window'}</Text>
                        </View>
                        <Text style={[styles.insightMetricTextSpec, { color: colors.textSecondary }]}>
                            {tp.avgTemp || 'Avg Temp'}: <Text style={{ fontWeight: '800' }}>{sowingInsight?.avgTemp || '--'}°C</Text>
                        </Text>
                        <View style={[styles.insightStatusBadgeSpec, { backgroundColor: sowingInsight?.isOptimal ? (isDark ? '#064E3B' : '#ECFDF5') : (isDark ? '#450a0a' : '#FEF2F2') }]}>
                            <Text style={[styles.insightStatusTextSpec, { color: sowingInsight?.isOptimal ? (isDark ? '#A7F3D0' : '#065F46') : (isDark ? '#FECACA' : '#991B1B') }]}>
                                {sowingInsight?.isOptimal ? (tp.optimalConditions || 'Optimal conditions.') : (tp.stressDetected || 'Stress detected.')}
                            </Text>
                        </View>
                    </View>

                    {/* Irrigation Advice Card */}
                    <View style={[styles.insightFullCardSpec, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.insightHeaderSpec}>
                            <View style={[styles.insightIconBoxSpec, { backgroundColor: isDark ? '#0e7490' : '#E0F2FE' }]}>
                                <Droplets size={18} color={isDark ? '#67e8f9' : '#0891B2'} />
                            </View>
                            <Text style={[styles.insightCardTitleSpec, { color: colors.text }]}>{tp.irrigationAdvice || 'Irrigation Advice'}</Text>
                        </View>
                        <Text style={[styles.insightMetricTextSpec, { color: colors.textSecondary }]}>
                            {t.forms?.common?.moisture || 'Moisture'}: <Text style={{ fontWeight: '800' }}>{irrigationInsight ? (irrigationInsight.soilMoisture * 100).toFixed(0) : '--'}%</Text>
                            {"\n"}
                            {t.forms?.common?.rainfall || 'Rain'}: <Text style={{ fontWeight: '800' }}>{irrigationInsight?.rainSum || '0'}mm</Text>
                        </Text>
                        <View style={[styles.insightStatusBadgeSpec, { backgroundColor: irrigationInsight?.isDry ? (isDark ? '#450a0a' : '#FEF2F2') : (isDark ? '#064E3B' : '#ECFDF5') }]}>
                            <Text style={[styles.insightStatusTextSpec, { color: irrigationInsight?.isDry ? (isDark ? '#FECACA' : '#991B1B') : (isDark ? '#A7F3D0' : '#065F46') }]}>
                                {irrigationInsight?.isDry ? (tp.waterNeeded || 'Water needed.') : (tp.adequate || 'Adequate.')}
                            </Text>
                        </View>
                    </View>

                    {/* Crop Rotation Card */}
                    <View style={[styles.insightFullCardSpec, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.insightHeaderSpec}>
                            <View style={[styles.insightIconBoxSpec, { backgroundColor: isDark ? '#581c87' : '#F3E8FF' }]}>
                                <Repeat size={18} color={isDark ? '#d8b4fe' : '#9333EA'} />
                            </View>
                            <Text style={[styles.insightCardTitleSpec, { color: colors.text }]}>{tp.cropRotation || 'Crop Rotation'}</Text>
                        </View>
                        <Dropdown
                            label=""
                            value={tp.rotation?.[selectedPrevCropKey]?.name || ""}
                            options={rotationOptions.map(o => o.name)}
                            onSelect={(val) => {
                                const opt = rotationOptions.find(o => o.name === val);
                                if (opt) setSelectedPrevCropKey(opt.key);
                            }}
                        />
                        {selectedPrevCropKey && tp.rotation?.[selectedPrevCropKey] && (
                            <View style={[styles.rotationDetailSpec, { backgroundColor: isDark ? '#3b0764' : '#FAF5FF', borderLeftColor: '#9333EA' }]}>
                                <Text style={[styles.rotationRecValSpec, { color: isDark ? '#e9d5ff' : '#7E22CE' }]}>{tp.rotation[selectedPrevCropKey].rec}</Text>
                                <Text style={[styles.rotationRecReasonSpec, { color: isDark ? '#d8b4fe' : '#9333EA' }]}>{tp.rotation[selectedPrevCropKey].reason}</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* 3. 3-Day Smart Irrigation Planner */}
                <Text style={[styles.sectionTitle, { marginTop: 24, color: colors.text }]}>{tp.smartPlanner || '3-Day Smart Irrigation Planner'}</Text>
                <View style={[styles.plannerCardFull, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.plannerHeaderSpec, { backgroundColor: '#059669' }]}>
                        <View style={styles.plannerIconTitle}>
                            <Droplets size={20} color="#FFF" />
                            <Text style={styles.plannerTitleText}>{tp.smartSchedule || 'Smart Irrigation Schedule'}</Text>
                        </View>
                        <View style={styles.aiTagSpec}>
                            <Text style={styles.aiTagTextSpec}>{tp.aiScheduled || 'AI-Scheduled'}</Text>
                        </View>
                    </View>
                    <View style={styles.plannerBodySpec}>
                        {irrigationSchedule.map((item, idx) => (
                            <View key={idx} style={[styles.scheduleItemLine, { backgroundColor: colors.inputBg }]}>
                                <View style={[styles.lineStrip, { backgroundColor: item.status === 'critical' ? '#F59E0B' : (item.status === 'safe' ? '#10B981' : '#3B82F6') }]} />
                                <View style={styles.scheduleMiniHeader}>
                                    <Text style={[styles.miniDate, { color: colors.textSecondary }]}>{item.date}</Text>
                                    <View style={[styles.miniBadgeSpec, { backgroundColor: item.status === 'critical' ? (isDark ? '#451a03' : '#FFFBEB') : (item.status === 'safe' ? (isDark ? '#062d17' : '#ECFDF5') : (isDark ? '#172554' : '#EFF6FF')) }]}>
                                        <Text style={[styles.miniBadgeTextSpec, { color: item.status === 'critical' ? '#F59E0B' : (item.status === 'safe' ? '#10B981' : '#3B82F6') }]}>{item.advice}</Text>
                                    </View>
                                </View>
                                <View style={styles.scheduleMetricsRow}>
                                    <Text style={[styles.metricLabelSpec, { color: colors.textSecondary }]}>Max: <Text style={[styles.metricValSpec, { color: colors.text }]}>{item.temp}°C</Text></Text>
                                    <Text style={[styles.metricLabelSpec, { color: colors.textSecondary }]}>Rain: <Text style={[styles.metricValSpec, { color: colors.text }]}>{item.rain}mm</Text></Text>
                                </View>
                            </View>
                        ))}
                    </View>
                    <View style={[styles.plannerFooterSpec, { backgroundColor: isDark ? '#172554' : '#EFF6FF', borderTopColor: isDark ? '#1e3a8a' : '#DBEAFE' }]}>
                        <CloudRain size={24} color="#3B82F6" />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[styles.tipLabelSpec, { color: isDark ? '#93c5fd' : '#1E40AF' }]}>{tp.precisionTip || "Precision Tip"}</Text>
                            <Text style={[styles.tipTextDef, { color: isDark ? '#60a5fa' : '#1D4ED8' }]}>{tp.tipText || "Leveraging rainfall forecasts saves up to 25% water."}</Text>
                        </View>
                    </View>
                </View>

                {/* 4. Real-time Soil Data (Satellite Based) */}
                <Text style={[styles.sectionTitle, { marginTop: 24, color: colors.text }]}>{tp.soilData || 'Real-time Soil Data'}</Text>
                <View style={styles.soilStatsGridSpec}>
                    <View style={[styles.soilStatCardLarge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.soilStatHeaderSpec}>
                            <View>
                                <Text style={[styles.soilStatTitleSpec, { color: colors.textSecondary }]}>{tp.soilMoisture || "Surface Soil Moisture"}</Text>
                                <Text style={[styles.soilStatValueSpec, { color: colors.text }]}>{weatherData?.current?.soil_moisture_0_to_1cm || '0.0'} m³/m³</Text>
                            </View>
                            <View style={[styles.soilIconBox, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
                                <Droplets size={24} color="#3B82F6" />
                            </View>
                        </View>
                        <Text style={[styles.soilStatTagSpec, { color: '#3B82F6' }]}>{tp.satelliteEst || "Satellite Estimation"}</Text>
                    </View>

                    <View style={[styles.soilStatCardLarge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.soilStatHeaderSpec}>
                            <View>
                                <Text style={[styles.soilStatTitleSpec, { color: colors.textSecondary }]}>{tp.soilTemp || "Soil Temperature (0cm)"}</Text>
                                <Text style={[styles.soilStatValueSpec, { color: colors.text }]}>{weatherData?.current?.soil_temperature_0cm || '0.0'}°C</Text>
                            </View>
                            <View style={[styles.soilIconBox, { backgroundColor: isDark ? '#431407' : '#FFF7ED' }]}>
                                <Thermometer size={24} color="#F97316" />
                            </View>
                        </View>
                        <Text style={[styles.soilStatTagSpec, { color: '#F97316' }]}>{tp.satelliteEst || "Satellite Estimation"}</Text>
                    </View>
                </View>

                {/* 5. Fertilizer Calculator & Investment Planner */}
                <Text style={[styles.sectionTitle, { marginTop: 24, color: colors.text }]}>{tp.calculatorTitle || 'Fertilizer & Investment Planner'}</Text>
                <View style={[styles.calcContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.calcHeader}>
                        <Sprout size={24} color="#059669" />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text style={[styles.calcTitle, { color: colors.text }]}>{tp.calcTitle || "Fertilizer Calculator"}</Text>
                        </View>
                        <View style={{ width: 140 }}>
                            <PlotDropdown onSelect={handlePlotSelectForCalc} />
                        </View>
                    </View>

                    <View style={styles.calcInputsGrid}>
                        <View style={styles.calcInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{t.cropAdvisor?.nitrogen || "N"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.n}
                                onChangeText={v => setCalcValues(p => ({ ...p, n: v }))}
                            />
                        </View>
                        <View style={styles.calcInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{t.cropAdvisor?.phosphorus || "P"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.p}
                                onChangeText={v => setCalcValues(p => ({ ...p, p: v }))}
                            />
                        </View>
                        <View style={styles.calcInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{t.cropAdvisor?.potassium || "K"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.k}
                                onChangeText={v => setCalcValues(p => ({ ...p, k: v }))}
                            />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.primaryBtn} onPress={handleCalcRecommendation}>
                        <View style={styles.btnContent}>
                            <Sprout size={18} color="#FFF" />
                            <Text style={styles.primaryBtnText}>{tp.calculateInsights || "Calculate All Insights"}</Text>
                        </View>
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border, marginVertical: 20 }]} />

                    <Text style={[styles.subSectionLabel, { color: colors.textSecondary }]}>{tp.investmentInputs || "INVESTMENT PLANNING INPUTS"}</Text>
                    
                    <View style={styles.plannerInputsGrid}>
                        <View style={styles.plannerInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{tp.area || "Area (HA)"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0.1"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.area}
                                onChangeText={v => setCalcValues(p => ({ ...p, area: v }))}
                            />
                        </View>
                        <View style={styles.plannerInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{tp.targetYield || "Yield (T/HA)"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="Auto"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.targetYield}
                                onChangeText={v => setCalcValues(p => ({ ...p, targetYield: v }))}
                            />
                        </View>
                        <View style={styles.plannerInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{tp.marketPrice || "Price (₹/T)"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.marketPrice}
                                onChangeText={v => setCalcValues(p => ({ ...p, marketPrice: v }))}
                            />
                        </View>
                    </View>
                    <View style={[styles.plannerInputsGrid, { marginTop: 10 }]}>
                        <View style={styles.plannerInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{tp.seedCost || "Seed (₹)"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.seedCost}
                                onChangeText={v => setCalcValues(p => ({ ...p, seedCost: v }))}
                            />
                        </View>
                        <View style={styles.plannerInputItem}>
                            <View style={styles.labelContainerSpec}>
                                <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>{tp.miscCost || "Misc (₹)"}</Text>
                            </View>
                            <TextInput
                                style={[styles.calcInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.otherCosts}
                                onChangeText={v => setCalcValues(p => ({ ...p, otherCosts: v }))}
                            />
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={[styles.primaryBtn, { marginTop: 20, backgroundColor: '#059669' }]} 
                        onPress={runFullAnalysis}
                        disabled={isCalculating}
                    >
                        {isCalculating ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <View style={styles.btnContent}>
                                <TrendingUp size={18} color="#FFF" />
                                <Text style={styles.primaryBtnText}>{tp.generateInsights || "Generate AI Analysis & Insights"}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* Inline Investment Results */}
                    {investmentPlan && (
                        <View style={styles.inlineResultContainer}>
                            <View style={[styles.inlineResultCard, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                <View style={styles.inlineProfitHeader}>
                                    <Text style={[styles.profitLabel, { color: colors.textSecondary }]}>{tp.netProfit || "Expected Net Profit"}</Text>
                                    <Text style={[styles.profitValue, { color: investmentPlan.isLoss ? '#EF4444' : '#059669' }]}>
                                        {investmentPlan.profit}
                                    </Text>
                                    <View style={[styles.riskBadge, { backgroundColor: investmentPlan.risk?.includes('High') || investmentPlan.risk?.includes('उच्च') ? '#FEE2E2' : '#D1FAE5' }]}>
                                        <Text style={[styles.riskText, { color: investmentPlan.risk?.includes('High') || investmentPlan.risk?.includes('उच्च') ? '#B91C1C' : '#065F46' }]}>
                                            Risk: {investmentPlan.risk}
                                        </Text>
                                    </View>
                                </View>

                                <View style={[styles.inlineStatsGrid, { borderTopColor: colors.border }]}>
                                    <View style={styles.inlineStatBox}>
                                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{tp.plannedYield || "Yield"}</Text>
                                        <Text style={[styles.statVal, { color: colors.text, fontSize: 16 }]}>{investmentPlan.yield}</Text>
                                    </View>
                                    <View style={styles.inlineStatBox}>
                                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{tp.expectedRev || "Revenue"}</Text>
                                        <Text style={[styles.statVal, { color: '#059669', fontSize: 16 }]}>{investmentPlan.revenue}</Text>
                                    </View>
                                    <View style={styles.inlineStatBox}>
                                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{tp.totalCosts || "Costs"}</Text>
                                        <Text style={[styles.statVal, { color: '#EF4444', fontSize: 16 }]}>{investmentPlan.cost}</Text>
                                    </View>
                                </View>

                                <TouchableOpacity 
                                    style={[styles.inlineDownloadBtn, { backgroundColor: '#059669' }]}
                                    onPress={() => downloadReport({
                                        result: investmentPlan.profit,
                                        advice: `Risk Level: ${investmentPlan.risk}. Estimated Yield: ${investmentPlan.yield}`,
                                        inputs: {
                                            "Target Crop": calcValues.crop || "Generic",
                                            "Land Area": calcValues.area + " Acres",
                                            "Planned Yield": investmentPlan.yield,
                                            "Expected Revenue": investmentPlan.revenue,
                                            "Total Input Costs": investmentPlan.cost,
                                            "Risk Level": investmentPlan.risk,
                                            "ROI Projection": investmentPlan.roi + "%"
                                        }
                                    }, 'investment')}
                                >
                                    <Download size={18} color="#FFF" />
                                    <Text style={styles.inlineDownloadText}>{tp.downloadReport || "Download Report"}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>

                {/* MODAL FOR RESULTS */}
                <Modal visible={modalVisible} animationType="fade" transparent statusBarTranslucent>
                    <View style={styles.resultModalOverlay}>
                        <View style={[styles.resultModalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <View style={styles.resultModalHeader}>
                                <View style={[styles.resultModalIconBox, { backgroundColor: modalType === 'fertilizer' ? '#059669' : '#0284C7' }]}>
                                    {modalType === 'fertilizer' ? <Sprout size={24} color="#FFF" /> : <BarChart3 size={24} color="#FFF" />}
                                </View>
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={[styles.resultModalTitle, { color: colors.text }]}>
                                        {modalType === 'fertilizer' ? (tp.fertResult || "Fertilizer Analysis") : (tp.investResult || "Investment Insights")}
                                    </Text>
                                    <Text style={[styles.resultModalSubtitle, { color: colors.textSecondary }]}>AI-Generated Report</Text>
                                </View>
                                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeResultModalBtn}>
                                    <X size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                                {modalType === 'fertilizer' && (
                                    <View style={styles.resultBox}>
                                        <View style={[styles.resultInfoCard, { backgroundColor: isDark ? '#064E3B20' : '#ECFDF5', borderColor: '#059669' }]}>
                                            <Info size={16} color="#059669" />
                                            <Text style={[styles.resultText, { color: colors.text }]}>{recommendation}</Text>
                                        </View>
                                        
                                        <View style={styles.resultDetailsList}>
                                            <View style={styles.detailItem}>
                                                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Nitrogen (N)</Text>
                                                <Text style={[styles.detailValue, { color: colors.text }]}>{calcValues.n} mg/kg</Text>
                                            </View>
                                            <View style={styles.detailItem}>
                                                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Phosphorus (P)</Text>
                                                <Text style={[styles.detailValue, { color: colors.text }]}>{calcValues.p} mg/kg</Text>
                                            </View>
                                            <View style={styles.detailItem}>
                                                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Potassium (K)</Text>
                                                <Text style={[styles.detailValue, { color: colors.text }]}>{calcValues.k} mg/kg</Text>
                                            </View>
                                        </View>
                                    </View>
                                )}
                            </ScrollView>

                            <View style={styles.modalFooter}>
                                <TouchableOpacity 
                                    style={[styles.downloadBtnFull, { backgroundColor: '#059669' }]}
                                    onPress={() => {
                                        if (modalType === 'fertilizer') {
                                            downloadReport({
                                                result: recommendation,
                                                advice: "Apply fertilizer as per identified nutrient deficits and localized weather patterns.",
                                                inputs: {
                                                    "Nitrogen (N)": calcValues.n,
                                                    "Phosphorus (P)": calcValues.p,
                                                    "Potassium (K)": calcValues.k,
                                                    "Target Crop": calcValues.crop || "Not Specified",
                                                    "Location": locationName,
                                                    "Timestamp": new Date().toLocaleString()
                                                }
                                            }, 'fertilizer');
                                        }
                                    }}
                                >
                                    <Download size={20} color="#FFF" />
                                    <Text style={styles.downloadBtnText}>{tp.downloadReport || "Download Report"}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
    backButton: { padding: 8, marginRight: 12, borderRadius: 8 },
    headerTitle: { fontSize: 24, fontWeight: '900' },
    descriptionSection: { paddingHorizontal: 24, paddingVertical: 12 },
    descriptionText: { fontSize: 13, lineHeight: 20 },
    content: { padding: 20 },
    weatherCard: { flexDirection: 'row', padding: 20, borderRadius: 24, marginHorizontal: 20, marginBottom: 20, borderWidth: 1, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
    weatherLocLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
    locRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    weatherLocText: { fontSize: 18, fontWeight: '900' },
    searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, flex: 1 },
    searchInput: { flex: 1, height: 40, fontSize: 14 },
    weatherStatsRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
    weatherStatItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    weatherStatVal: { fontSize: 15, fontWeight: '900' },
    weatherStatLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
    verticalDivider: { width: 1, height: 24 },
    sectionTitle: { fontSize: 20, fontWeight: '900', marginBottom: 16 },

    // IMD Portal Styles (Unified)
    imdPortalContainer: { borderRadius: 28, padding: 24, borderWidth: 1 },
    imdPortalHeader: { marginHorizontal: -24, marginTop: -24, padding: 24, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginBottom: 20 },
    imdPortalTitle: { fontSize: 18, fontWeight: '900', color: '#FFF' },
    imdPortalSubtitle: { fontSize: 11, color: '#BFDBFE', marginTop: 2 },
    imdSelectorContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    imdDataGridSpec: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    imdCardSpec: { flex: 1, padding: 16, borderRadius: 20, borderWidth: 1 },
    imdCardTitleSpec: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
    miniBadgeSpec: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, marginBottom: 6 },
    miniBadgeTextSpec: { fontSize: 10, fontWeight: '900' },
    imdSubTextSpec: { fontSize: 10, fontWeight: '600' },
    imdRainValSpec: { fontSize: 24, fontWeight: '900', color: '#2563EB' },

    imdForecastCardFull: { borderTopWidth: 1, paddingTop: 20 },
    imdForecastTitle: { fontSize: 15, fontWeight: '800', marginBottom: 12 },
    imdForecastMain: { padding: 16, borderRadius: 16, marginBottom: 12 },
    imdTodayTag: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', marginBottom: 4 },
    imdTodayForecastText: { fontSize: 16, fontWeight: '900', marginBottom: 8 },
    imdTodayTempsRow: { flexDirection: 'row', gap: 12 },
    tempHigh: { fontSize: 14, fontWeight: '800' },
    tempLow: { fontSize: 14, fontWeight: '800' },
    imdForecastSmallRow: { flexDirection: 'row', justifyContent: 'space-between' },
    imdSmallDay: { alignItems: 'center', padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 4 },
    imdSmallDayLabel: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
    imdSmallDayTemp: { fontSize: 14, fontWeight: '800' },

    // Insights Spec
    insightsCardRowFull: { gap: 16 },
    insightFullCardSpec: { borderRadius: 24, padding: 20, borderWidth: 1 },
    insightHeaderSpec: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    insightIconBoxSpec: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    insightCardTitleSpec: { fontSize: 16, fontWeight: '900' },
    insightMetricTextSpec: { fontSize: 14, fontWeight: '500', marginBottom: 12 },
    insightStatusBadgeSpec: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, alignSelf: 'flex-start' },
    insightStatusTextSpec: { fontSize: 12, fontWeight: '800' },
    rotationDetailSpec: { marginTop: 12, padding: 12, borderRadius: 12, borderLeftWidth: 4 },
    rotationRecValSpec: { fontSize: 15, fontWeight: '900', marginBottom: 4 },
    rotationRecReasonSpec: { fontSize: 11, lineHeight: 16 },

    // Planner Spec
    plannerCardFull: { borderRadius: 28, overflow: 'hidden', borderWidth: 1 },
    plannerHeaderSpec: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    plannerIconTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    plannerTitleText: { fontSize: 17, fontWeight: '900', color: '#FFF' },
    aiTagSpec: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    aiTagTextSpec: { color: '#FFF', fontSize: 10, fontWeight: '900' },
    plannerBodySpec: { padding: 20 },
    scheduleItemLine: { padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 0 },
    lineStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 },
    scheduleMiniHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    miniDate: { fontSize: 12, fontWeight: '800' },
    scheduleMetricsRow: { flexDirection: 'row', gap: 16 },
    metricLabelSpec: { fontSize: 11, fontWeight: '700' },
    metricValSpec: { fontWeight: '900' },
    plannerFooterSpec: { padding: 16, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1 },
    tipLabelSpec: { fontSize: 14, fontWeight: '800' },
    tipTextDef: { fontSize: 12 },

    // Soil Stats Grid
    soilStatsGridSpec: { flexDirection: 'row', gap: 12 },
    soilStatCardLarge: { flex: 1, padding: 20, borderRadius: 24, borderWidth: 1 },
    soilStatHeaderSpec: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    soilStatTitleSpec: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', marginBottom: 4 },
    soilStatValueSpec: { fontSize: 17, fontWeight: '900' },
    soilIconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    soilStatTagSpec: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },

    // Calc Bottom Spec
    formCardSpecBottom: { borderRadius: 28, borderWidth: 1 },
    calcRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    calcInputSpec: { padding: 14, borderRadius: 14, borderWidth: 1, fontSize: 15, fontWeight: '600' },
    calcBtnSpec: { backgroundColor: '#059669', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    calcBtnTextSpec: { color: '#FFF', fontSize: 16, fontWeight: '900' },
    calcResultBoxDef: { marginTop: 20, padding: 20, borderRadius: 20, flexDirection: 'row', gap: 14, alignItems: 'center', borderWidth: 1 },
    calcResultLabelDef: { fontSize: 12, fontWeight: '700', marginBottom: 2 },
    calcResultTextDef: { fontSize: 18, fontWeight: '900' },

    // Legacy/Internal dropdown styles
    label: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
    inputGroup: { marginBottom: 16 },
    dropdownBtn: { padding: 14, borderRadius: 14, borderWidth: 1 },
    dropdownText: { fontSize: 15, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '80%' },
    modalTitle: { fontSize: 22, fontWeight: '900', marginBottom: 20 },
    optionItem: { paddingVertical: 18, borderBottomWidth: 1 },
    optionText: { fontSize: 16, fontWeight: '600' },
    closeBtn: { marginTop: 20, padding: 18, backgroundColor: '#059669', borderRadius: 18, alignItems: 'center' },
    closeText: { color: '#FFF', fontWeight: '900', fontSize: 16 },

    selectedItemText: { color: '#059669', fontWeight: 'bold' },

    // Calculator Styles
    calcContainer: { padding: 20, borderRadius: 24, borderWidth: 1, marginBottom: 20 },
    calcHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    calcTitle: { fontSize: 18, fontWeight: '900' },
    calcInputsGrid: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    calcInputItem: { flex: 1 },
    labelContainerSpec: { height: 32, justifyContent: 'flex-end', marginBottom: 6 },
    miniLabel: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
    calcInput: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 15, fontWeight: '700' },
    primaryBtn: { backgroundColor: '#059669', height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, elevation: 3 },
    primaryBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
    divider: { height: 1, width: '100%' },
    subSectionLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 12 },
    plannerInputsGrid: { flexDirection: 'row', gap: 10 },
    plannerInputItem: { flex: 1 },
    roiBox: { alignItems: 'flex-end' },
    btnContent: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' },

    // Result Modal Specific Styles (Unique names to avoid conflicts)
    resultModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
    resultModalContent: { borderRadius: 32, borderWidth: 1, overflow: 'hidden', maxHeight: '85%', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
    resultModalHeader: { flexDirection: 'row', alignItems: 'center', padding: 24, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
    resultModalIconBox: { width: 50, height: 50, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    resultModalTitle: { fontSize: 20, fontWeight: '900' },
    resultModalSubtitle: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
    closeResultModalBtn: { padding: 8 },
    modalScroll: { padding: 24 },
    modalFooter: { padding: 24, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)' },
    
    resultBox: { gap: 20 },
    resultInfoCard: { padding: 20, borderRadius: 20, borderWidth: 1, flexDirection: 'row', gap: 12 },
    resultText: { flex: 1, fontSize: 15, fontWeight: '700', lineHeight: 22 },
    resultDetailsList: { gap: 12 },
    detailItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
    detailLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
    detailValue: { fontSize: 16, fontWeight: '800' },
    
    profitHeader: { alignItems: 'center', marginBottom: 20 },
    profitLabel: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
    profitValue: { fontSize: 36, fontWeight: '900' },
    riskBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginTop: 10 },
    riskText: { fontSize: 12, fontWeight: '800' },
    
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 20, borderTopWidth: 1 },
    statBox: { flex: 1, minWidth: '45%', padding: 16, backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: 16 },
    statLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
    statVal: { fontSize: 18, fontWeight: '900' },
    
    downloadBtnFull: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, borderRadius: 20, gap: 12 },
    downloadBtnText: { color: '#FFF', fontSize: 16, fontWeight: '900' },

    inlineResultContainer: { marginTop: 24 },
    inlineResultCard: { padding: 20, borderRadius: 24, borderWidth: 1 },
    inlineProfitHeader: { alignItems: 'center', marginBottom: 16 },
    inlineStatsGrid: { flexDirection: 'row', gap: 12, paddingTop: 16, borderTopWidth: 1, marginTop: 16 },
    inlineStatBox: { flex: 1, alignItems: 'center' },
    inlineDownloadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 16, gap: 8, marginTop: 20 },
    inlineDownloadText: { color: '#FFF', fontSize: 13, fontWeight: '800' }
});

export default PrecisionFarmingScreen;
