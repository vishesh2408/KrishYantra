import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Sprout, Droplets, Thermometer, Wind, CloudRain, CheckCircle, Activity, Layers, Edit2, Search, X, Repeat, Calendar } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';
import { API_URL } from '../config';

// Reusable Dropdown Component
const Dropdown = ({ label, value, options, onSelect }) => {
    const [visible, setVisible] = useState(false);
    return (
        <View style={styles.inputGroup}>
            <Text style={styles.label}>{label}</Text>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setVisible(true)}>
                <Text style={[styles.dropdownText, !value && { color: '#94A3B8' }]}>{value || `Select ${label}`}</Text>
            </TouchableOpacity>
            <Modal visible={visible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select {label}</Text>
                        <FlatList
                            data={options}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={styles.optionItem} onPress={() => { onSelect(item); setVisible(false); }}>
                                    <Text style={styles.optionText}>{item}</Text>
                                </TouchableOpacity>
                            )}
                        />
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setVisible(false)}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

// Rotation Logic
const rotationMap = {
    'Rice': { rec: 'Wheat, Pulses, or Mustard', reason: 'Restores nitrogen and breaks pest cycles.' },
    'Wheat': { rec: 'Legumes or Maize', reason: 'Legumes fix nitrogen; Maize uses different soil zones.' },
    'Maize': { rec: 'Soybean or Groundnut', reason: 'Legumes replenish nutrients depleted by Maize.' },
    'Cotton': { rec: 'Wheat or Sorghum', reason: 'Improve soil structure & break pest cycles.' },
    'Sugarcane': { rec: 'Ratoon or Legumes', reason: 'Maintains long-term soil fertility.' }
};

const IMD_STATES = {
    "1": "TELANGANA", "2": "ANDHRA PRADESH", "3": "HIMACHAL PRADESH", "4": "KERALA", "5": "UTTAR PRADESH",
    "6": "MEGHALAYA", "7": "DELHI", "8": "RAJASTHAN", "9": "GUJARAT", "10": "ODISHA", "11": "BIHAR",
    "12": "CHHATTISGARH", "13": "KARNATAKA", "14": "MIZORAM", "15": "JHARKHAND", "16": "TRIPURA",
    "17": "CHANDIGARH", "18": "JAMMU & KASHMIR", "19": "GOA", "20": "SIKKIM", "21": "MAHARASHTRA",
    "22": "HARYANA", "23": "LADAKH", "24": "ASSAM", "25": "TAMIL NADU", "26": "WEST BENGAL",
    "27": "MADHYA PRADESH", "28": "ARUNACHAL PRADESH", "29": "LAKSHADWEEP", "30": "MANIPUR",
    "31": "UTTARAKHAND", "32": "NAGALAND", "33": "PUDUCHERRY", "34": "PUNJAB", "35": "ANDAMAN & NICOBAR",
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
    const [loading, setLoading] = useState(false);
    const [weatherData, setWeatherData] = useState(null);
    const [locationName, setLocationName] = useState('New Delhi, IN');
    const [result, setResult] = useState(null);

    // Search Location
    const [isEditingLoc, setIsEditingLoc] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [selectedPrevCrop, setSelectedPrevCrop] = useState('');

    // Fertilizer Calculator State
    const [calcValues, setCalcValues] = useState({ n: '', p: '', k: '' });
    const [recommendation, setRecommendation] = useState(null);

    // IMD Official States
    const [selectedImdStateId, setSelectedImdStateId] = useState('7'); // Delhi
    const [selectedImdCityId, setSelectedImdCityId] = useState('42182');
    const [imdData, setImdData] = useState({ city: null, nowcast: null, warnings: null, rainfall: null, loading: false });

    // Lists
    const rotationCrops = Object.keys(rotationMap);

    useEffect(() => {
        fetchWeather(28.61, 77.20);
    }, []);

    const fetchWeather = async (lat, lon) => {
        try {
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,soil_temperature_0cm,soil_moisture_0_to_1cm&daily=temperature_2m_max,temperature_2m_min,rain_sum&timezone=auto`);
            const data = await res.json();
            setWeatherData(data);
        } catch (e) {
            console.error("Weather Error", e);
        }
    };

    const handleSearchLocation = async () => {
        if (!searchQuery.trim()) return;
        setLoading(true);
        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${searchQuery}&count=1&language=en&format=json`);
            const data = await res.json();
            if (data.results && data.results.length > 0) {
                const loc = data.results[0];
                await fetchWeather(loc.latitude, loc.longitude);
                setLocationName(`${loc.name}, ${loc.country_code}`);
                setIsEditingLoc(false);
                setSearchQuery('');
            } else {
                showToast("Location not found.", 'error');
            }
        } catch (e) {
            showToast("Search failed.", 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCalculateFertilizer = async () => {
        if (!calcValues.n || !calcValues.p || !calcValues.k) {
            showToast("Please enter N, P, and K values.", 'error');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                N: Number(calcValues.n),
                P: Number(calcValues.p),
                K: Number(calcValues.k),
                temperature: weatherData?.current?.temperature_2m || 25,
                humidity: weatherData?.current?.relative_humidity_2m || 50,
                ph: 6.5,
                rainfall: weatherData?.daily?.rain_sum[0] || 0
            };

            const response = await fetch(`${API_URL}/ai/fertilizer-recommendation`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (data.success) {
                setRecommendation(data.data.fertilizer_name);
            } else {
                showToast("Calculation failed.", 'error');
            }
        } catch (error) {
            showToast("Network error.", 'error');
        } finally {
            setLoading(false);
        }
    };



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
    }, [selectedImdStateId, selectedImdCityId]);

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
            return {
                date: new Date(date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
                temp,
                rain,
                advice: needsWater ? 'Full Irrigation' : (rain > 5 ? 'Skip' : 'Light Mist'),
                status: needsWater ? 'critical' : (rain > 5 ? 'safe' : 'neutral')
            };
        });

        return { soilMoisture, rainSum, isDry, schedule };
    }, [weatherData]);

    const irrigationSchedule = irrigationInsight?.schedule || [];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color="#0F172A" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Precision Farming</Text>
                    <Text style={styles.headerSubtitle}>Monitor soil health, track nutrient levels over time, and use data to optimize your resource usage for maximum yield.</Text>
                </View>
            </View>

            {weatherData && (
                <View style={styles.weatherCard}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.weatherLocLabel}>Current Location</Text>
                        {isEditingLoc ? (
                            <View style={styles.searchBox}>
                                <TextInput
                                    autoFocus
                                    style={styles.searchInput}
                                    placeholder="City..."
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
                                <Text style={styles.weatherLocText}>{locationName}</Text>
                                <Edit2 size={14} color="#94A3B8" />
                            </TouchableOpacity>
                        )}
                    </View>
                    <View style={styles.weatherStatsRow}>
                        <View style={styles.weatherStatItem}>
                            <Thermometer size={16} color="#F59E0B" />
                            <View>
                                <Text style={styles.weatherStatVal}>{weatherData.current.temperature_2m}Â°C</Text>
                                <Text style={styles.weatherStatLabel}>Temp</Text>
                            </View>
                        </View>
                        <View style={styles.verticalDivider} />
                        <View style={styles.weatherStatItem}>
                            <Droplets size={16} color="#3B82F6" />
                            <View>
                                <Text style={styles.weatherStatVal}>{weatherData.current.relative_humidity_2m}%</Text>
                                <Text style={styles.weatherStatLabel}>Humidity</Text>
                            </View>
                        </View>
                    </View>
                </View>
            )}



            <ScrollView contentContainerStyle={styles.content}>
                {/* 1. Official IMD Portal */}
                <View style={styles.imdPortalContainer}>
                    <View style={styles.imdPortalHeader}>
                        <View>
                            <Text style={styles.imdPortalTitle}>IMD Official Weather Portal</Text>
                            <Text style={styles.imdPortalSubtitle}>Official Data for all Indian States & Districts</Text>
                        </View>
                    </View>

                    <View style={styles.imdSelectorContainer}>
                        <View style={{ flex: 1 }}>
                            <Dropdown
                                label="State"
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
                                label="City"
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
                            <View style={[styles.imdCardSpec, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7' }]}>
                                <Text style={styles.imdCardTitleSpec}>IMD Warnings</Text>
                                <View style={[styles.miniBadgeSpec, { backgroundColor: imdData.warnings?.[0]?.Day1_Color === '1' ? '#FEE2E2' : '#D1FAE5' }]}>
                                    <Text style={[styles.miniBadgeTextSpec, { color: imdData.warnings?.[0]?.Day1_Color === '1' ? '#B91C1C' : '#047857' }]}>
                                        {imdData.warnings?.[0]?.Day_1 === '1' ? 'No Warning' : 'Alert Issued'}
                                    </Text>
                                </View>
                                <Text style={styles.imdSubTextSpec}>Issued: {imdData.warnings?.[0]?.Date || 'N/A'}</Text>
                            </View>

                            {/* Rainfall Card */}
                            <View style={[styles.imdCardSpec, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                                <Text style={styles.imdCardTitleSpec}>Rainfall Stats</Text>
                                <Text style={styles.imdRainValSpec}>{imdData.rainfall?.Daily_Actual || '0.0'} mm</Text>
                                <Text style={styles.imdSubTextSpec}>Daily Recorded</Text>
                            </View>
                        </View>
                    )}

                    {imdData.city && (
                        <View style={styles.imdForecastCardFull}>
                            <Text style={styles.imdForecastTitle}>5-Day Official Forecast</Text>
                            <View style={styles.imdForecastMain}>
                                <Text style={styles.imdTodayTag}>Today's Outlook</Text>
                                <Text style={styles.imdTodayForecastText}>{imdData.city[0]?.Todays_Forecast}</Text>
                                <View style={styles.imdTodayTempsRow}>
                                    <Text style={[styles.tempHigh, { color: '#EA580C' }]}>High: {imdData.city[0]?.Todays_Forecast_Max_Temp}Â°</Text>
                                    <Text style={[styles.tempLow, { color: '#2563EB' }]}>Low: {imdData.city[0]?.Todays_Forecast_Min_temp}Â°</Text>
                                </View>
                            </View>
                            <View style={styles.imdForecastSmallRow}>
                                {[2, 3, 4, 5].map(day => (
                                    <View key={day} style={styles.imdSmallDay}>
                                        <Text style={styles.imdSmallDayLabel}>Day {day}</Text>
                                        <Text style={styles.imdSmallDayTemp}>{imdData.city[0]?.[`Day_${day}_Max_Temp`]}Â°</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}
                </View>

                {/* 2. AI Insights & Planning (3 Cards) */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>AI Insights & Planning</Text>
                <View style={styles.insightsCardRowFull}>
                    {/* Sowing Window Card */}
                    <View style={styles.insightFullCardSpec}>
                        <View style={styles.insightHeaderSpec}>
                            <View style={[styles.insightIconBoxSpec, { backgroundColor: '#DBEAFE' }]}>
                                <Calendar size={18} color="#2563EB" />
                            </View>
                            <Text style={styles.insightCardTitleSpec}>Sowing Window</Text>
                        </View>
                        <Text style={styles.insightMetricTextSpec}>
                            Avg Temp: <Text style={{ fontWeight: '800' }}>{sowingInsight?.avgTemp || '--'}Â°C</Text>
                        </Text>
                        <View style={[styles.insightStatusBadgeSpec, { backgroundColor: sowingInsight?.isOptimal ? '#ECFDF5' : '#FEF2F2' }]}>
                            <Text style={[styles.insightStatusTextSpec, { color: sowingInsight?.isOptimal ? '#065F46' : '#991B1B' }]}>
                                {sowingInsight?.isOptimal ? 'Optimal conditions.' : 'Stress detected.'}
                            </Text>
                        </View>
                    </View>

                    {/* Irrigation Advice Card */}
                    <View style={styles.insightFullCardSpec}>
                        <View style={styles.insightHeaderSpec}>
                            <View style={[styles.insightIconBoxSpec, { backgroundColor: '#E0F2FE' }]}>
                                <Droplets size={18} color="#0891B2" />
                            </View>
                            <Text style={styles.insightCardTitleSpec}>Irrigation Advice</Text>
                        </View>
                        <Text style={styles.insightMetricTextSpec}>
                            Moisture: <Text style={{ fontWeight: '800' }}>{irrigationInsight ? (irrigationInsight.soilMoisture * 100).toFixed(0) : '--'}%</Text>
                            {"\n"}
                            Rain: <Text style={{ fontWeight: '800' }}>{irrigationInsight?.rainSum || '0'}mm</Text>
                        </Text>
                        <View style={[styles.insightStatusBadgeSpec, { backgroundColor: irrigationInsight?.isDry ? '#FEF2F2' : '#ECFDF5' }]}>
                            <Text style={[styles.insightStatusTextSpec, { color: irrigationInsight?.isDry ? '#991B1B' : '#065F46' }]}>
                                {irrigationInsight?.isDry ? 'Water needed.' : 'Adequate.'}
                            </Text>
                        </View>
                    </View>

                    {/* Crop Rotation Card */}
                    <View style={styles.insightFullCardSpec}>
                        <View style={styles.insightHeaderSpec}>
                            <View style={[styles.insightIconBoxSpec, { backgroundColor: '#F3E8FF' }]}>
                                <Repeat size={18} color="#9333EA" />
                            </View>
                            <Text style={styles.insightCardTitleSpec}>Crop Rotation</Text>
                        </View>
                        <Dropdown
                            label=""
                            value={selectedPrevCrop}
                            options={rotationCrops}
                            onSelect={setSelectedPrevCrop}
                        />
                        {selectedPrevCrop && (
                            <View style={styles.rotationDetailSpec}>
                                <Text style={styles.rotationRecValSpec}>{rotationMap[selectedPrevCrop].rec}</Text>
                                <Text style={styles.rotationRecReasonSpec}>{rotationMap[selectedPrevCrop].reason}</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* 3. 3-Day Smart Irrigation Planner */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>3-Day Smart Irrigation Planner</Text>
                <View style={styles.plannerCardFull}>
                    <View style={styles.plannerHeaderSpec}>
                        <View style={styles.plannerIconTitle}>
                            <Droplets size={20} color="#FFF" />
                            <Text style={styles.plannerTitleText}>Smart Irrigation Schedule</Text>
                        </View>
                        <View style={styles.aiTagSpec}>
                            <Text style={styles.aiTagTextSpec}>AI-Scheduled</Text>
                        </View>
                    </View>
                    <View style={styles.plannerBodySpec}>
                        {irrigationSchedule.map((item, idx) => (
                            <View key={idx} style={styles.scheduleItemLine}>
                                <View style={[styles.lineStrip, { backgroundColor: item.status === 'critical' ? '#F59E0B' : (item.status === 'safe' ? '#10B981' : '#3B82F6') }]} />
                                <View style={styles.scheduleMiniHeader}>
                                    <Text style={styles.miniDate}>{item.date}</Text>
                                    <View style={[styles.miniBadgeSpec, { backgroundColor: item.status === 'critical' ? '#FFFBEB' : (item.status === 'safe' ? '#ECFDF5' : '#EFF6FF') }]}>
                                        <Text style={[styles.miniBadgeTextSpec, { color: item.status === 'critical' ? '#B45309' : (item.status === 'safe' ? '#047857' : '#1D4ED8') }]}>{item.advice}</Text>
                                    </View>
                                </View>
                                <View style={styles.scheduleMetricsRow}>
                                    <Text style={styles.metricLabelSpec}>Max: <Text style={styles.metricValSpec}>{item.temp}Â°C</Text></Text>
                                    <Text style={styles.metricLabelSpec}>Rain: <Text style={styles.metricValSpec}>{item.rain}mm</Text></Text>
                                </View>
                            </View>
                        ))}
                    </View>
                    <View style={styles.plannerFooterSpec}>
                        <CloudRain size={24} color="#1D4ED8" />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.tipLabelSpec}>Precision Tip</Text>
                            <Text style={styles.tipTextDef}>Leveraging rainfall forecasts saves up to 25% water.</Text>
                        </View>
                    </View>
                </View>

                {/* 4. Real-time Soil Data (Satellite Based) */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Real-time Soil Data</Text>
                <View style={styles.soilStatsGridSpec}>
                    <View style={styles.soilStatCardLarge}>
                        <View style={styles.soilStatHeaderSpec}>
                            <View>
                                <Text style={styles.soilStatTitleSpec}>Surface Soil Moisture</Text>
                                <Text style={styles.soilStatValueSpec}>{weatherData?.current?.soil_moisture_0_to_1cm || '0.0'} mÂ³/mÂ³</Text>
                            </View>
                            <View style={[styles.soilIconBox, { backgroundColor: '#EFF6FF' }]}>
                                <Droplets size={24} color="#3B82F6" />
                            </View>
                        </View>
                        <Text style={styles.soilStatTagSpec}>Satellite Estimation</Text>
                    </View>

                    <View style={styles.soilStatCardLarge}>
                        <View style={styles.soilStatHeaderSpec}>
                            <View>
                                <Text style={styles.soilStatTitleSpec}>Soil Temperature (0cm)</Text>
                                <Text style={styles.soilStatValueSpec}>{weatherData?.current?.soil_temperature_0cm || '0.0'}Â°C</Text>
                            </View>
                            <View style={[styles.soilIconBox, { backgroundColor: '#FFF7ED' }]}>
                                <Thermometer size={24} color="#F97316" />
                            </View>
                        </View>
                        <Text style={[styles.soilStatTagSpec, { color: '#F97316' }]}>Satellite Estimation</Text>
                    </View>
                </View>

                {/* 5. Fertilizer Calculator Section */}
                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Fertilizer Calculator</Text>
                <View style={[styles.formCardSpecBottom, { padding: 20 }]}>
                    <View style={styles.calcRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.label}>Nitrogen (N)</Text>
                            <TextInput
                                style={styles.calcInputSpec}
                                placeholder="mg/kg"
                                keyboardType="numeric"
                                value={calcValues.n}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, n: v }))}
                            />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.label}>Phosphorus (P)</Text>
                            <TextInput
                                style={styles.calcInputSpec}
                                placeholder="mg/kg"
                                keyboardType="numeric"
                                value={calcValues.p}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, p: v }))}
                            />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.label}>Potassium (K)</Text>
                            <TextInput
                                style={styles.calcInputSpec}
                                placeholder="mg/kg"
                                keyboardType="numeric"
                                value={calcValues.k}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, k: v }))}
                            />
                        </View>
                    </View>
                    <TouchableOpacity style={styles.calcBtnSpec} onPress={handleCalculateFertilizer} disabled={loading}>
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.calcBtnTextSpec}>Get Recommendation</Text>}
                    </TouchableOpacity>

                    {recommendation && (
                        <View style={styles.calcResultBoxDef}>
                            <CheckCircle size={20} color="#059669" />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.calcResultLabelDef}>Recommended Fertilizer</Text>
                                <Text style={styles.calcResultTextDef}>{recommendation}</Text>
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backButton: { padding: 8, marginRight: 12, backgroundColor: '#F1F5F9', borderRadius: 8 },
    headerTitle: { fontSize: 24, fontWeight: '900', color: '#0F172A' },
    headerSubtitle: { fontSize: 13, color: '#64748B', lineHeight: 18, marginTop: 4, paddingRight: 20 },
    content: { padding: 20 },
    weatherCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 20, borderRadius: 24, marginHorizontal: 20, marginTop: -20, borderWidth: 1, borderColor: '#F1F5F9', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
    weatherLocLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 },
    locRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    weatherLocText: { fontSize: 18, fontWeight: '900', color: '#1E293B' },
    searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F8FAFC', paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', flex: 1 },
    searchInput: { flex: 1, height: 40, fontSize: 14, color: '#1E293B' },
    weatherStatsRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
    weatherStatItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    weatherStatVal: { fontSize: 15, fontWeight: '900', color: '#1E293B' },
    weatherStatLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' },
    verticalDivider: { width: 1, height: 24, backgroundColor: '#F1F5F9' },
    sectionTitle: { fontSize: 20, fontWeight: '900', color: '#0F172A', marginBottom: 16 },

    // IMD Portal Styles (Unified)
    imdPortalContainer: { backgroundColor: '#FFF', borderRadius: 28, padding: 24, borderWidth: 1, borderColor: '#F1F5F9' },
    imdPortalHeader: { backgroundColor: '#2563EB', marginHorizontal: -24, marginTop: -24, padding: 24, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginBottom: 20 },
    imdPortalTitle: { fontSize: 18, fontWeight: '900', color: '#FFF' },
    imdPortalSubtitle: { fontSize: 11, color: '#BFDBFE', marginTop: 2 },
    imdSelectorContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    imdDataGridSpec: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    imdCardSpec: { flex: 1, padding: 16, borderRadius: 20, borderWidth: 1 },
    imdCardTitleSpec: { fontSize: 13, fontWeight: '800', color: '#1E293B', marginBottom: 8 },
    miniBadgeSpec: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, marginBottom: 6 },
    miniBadgeTextSpec: { fontSize: 10, fontWeight: '900' },
    imdSubTextSpec: { fontSize: 10, color: '#64748B', fontWeight: '600' },
    imdRainValSpec: { fontSize: 24, fontWeight: '900', color: '#2563EB' },

    imdForecastCardFull: { borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 20 },
    imdForecastTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B', marginBottom: 12 },
    imdForecastMain: { backgroundColor: '#F8FAFC', padding: 16, borderRadius: 16, marginBottom: 12 },
    imdTodayTag: { fontSize: 10, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 },
    imdTodayForecastText: { fontSize: 16, fontWeight: '900', color: '#1E293B', marginBottom: 8 },
    imdTodayTempsRow: { flexDirection: 'row', gap: 12 },
    tempHigh: { fontSize: 14, fontWeight: '800' },
    tempLow: { fontSize: 14, fontWeight: '800' },
    imdForecastSmallRow: { flexDirection: 'row', justifyContent: 'space-between' },
    imdSmallDay: { alignItems: 'center', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 4 },
    imdSmallDayLabel: { fontSize: 10, fontWeight: '700', color: '#64748B', marginBottom: 2 },
    imdSmallDayTemp: { fontSize: 14, fontWeight: '800', color: '#1E293B' },

    // Insights Spec
    insightsCardRowFull: { gap: 16 },
    insightFullCardSpec: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F1F5F9' },
    insightHeaderSpec: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    insightIconBoxSpec: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    insightCardTitleSpec: { fontSize: 16, fontWeight: '900', color: '#1E293B' },
    insightMetricTextSpec: { fontSize: 14, color: '#64748B', fontWeight: '500', marginBottom: 12 },
    insightStatusBadgeSpec: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, alignSelf: 'flex-start' },
    insightStatusTextSpec: { fontSize: 12, fontWeight: '800' },
    rotationDetailSpec: { marginTop: 12, backgroundColor: '#FAF5FF', padding: 12, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#9333EA' },
    rotationRecValSpec: { fontSize: 15, fontWeight: '900', color: '#7E22CE', marginBottom: 4 },
    rotationRecReasonSpec: { fontSize: 11, color: '#9333EA', lineHeight: 16 },

    // Planner Spec
    plannerCardFull: { backgroundColor: '#FFF', borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9' },
    plannerHeaderSpec: { backgroundColor: '#059669', padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    plannerIconTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    plannerTitleText: { fontSize: 17, fontWeight: '900', color: '#FFF' },
    aiTagSpec: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    aiTagTextSpec: { color: '#FFF', fontSize: 10, fontWeight: '900' },
    plannerBodySpec: { padding: 20 },
    scheduleItemLine: { backgroundColor: '#F8FAFC', padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 0 },
    lineStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 },
    scheduleMiniHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    miniDate: { fontSize: 12, fontWeight: '800', color: '#64748B' },
    scheduleMetricsRow: { flexDirection: 'row', gap: 16 },
    metricLabelSpec: { fontSize: 11, color: '#94A3B8', fontWeight: '700' },
    metricValSpec: { color: '#1E293B', fontWeight: '900' },
    plannerFooterSpec: { backgroundColor: '#EFF6FF', padding: 16, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#DBEAFE' },
    tipLabelSpec: { fontSize: 14, fontWeight: '800', color: '#1E40AF' },
    tipTextDef: { fontSize: 12, color: '#1D4ED8' },

    // Soil Stats Grid
    soilStatsGridSpec: { flexDirection: 'row', gap: 12 },
    soilStatCardLarge: { flex: 1, backgroundColor: '#FFF', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#F1F5F9' },
    soilStatHeaderSpec: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    soilStatTitleSpec: { fontSize: 10, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 },
    soilStatValueSpec: { fontSize: 17, fontWeight: '900', color: '#1E293B' },
    soilIconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    soilStatTagSpec: { fontSize: 10, fontWeight: '700', color: '#3B82F6', textTransform: 'uppercase' },

    // Calc Bottom Spec
    formCardSpecBottom: { backgroundColor: '#FFF', borderRadius: 28, borderWidth: 1, borderColor: '#F1F5F9' },
    calcRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    calcInputSpec: { backgroundColor: '#F8FAFC', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 15, fontWeight: '600', color: '#1E293B' },
    calcBtnSpec: { backgroundColor: '#059669', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    calcBtnTextSpec: { color: '#FFF', fontSize: 16, fontWeight: '900' },
    calcResultBoxDef: { marginTop: 20, padding: 20, backgroundColor: '#ECFDF5', borderRadius: 20, flexDirection: 'row', gap: 14, alignItems: 'center', borderWidth: 1, borderColor: '#D1FAE5' },
    calcResultLabelDef: { fontSize: 12, fontWeight: '700', color: '#047857', marginBottom: 2 },
    calcResultTextDef: { fontSize: 18, fontWeight: '900', color: '#064E3B' },

    // Legacy/Internal dropdown styles
    label: { fontSize: 14, fontWeight: '700', color: '#64748B', marginBottom: 8 },
    inputGroup: { marginBottom: 16 },
    dropdownBtn: { backgroundColor: '#F8FAFC', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0' },
    dropdownText: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '80%' },
    modalTitle: { fontSize: 22, fontWeight: '900', color: '#0F172A', marginBottom: 20 },
    optionItem: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    optionText: { fontSize: 16, fontWeight: '600', color: '#334155' },
    closeBtn: { marginTop: 20, padding: 18, backgroundColor: '#0F172A', borderRadius: 18, alignItems: 'center' },
    closeText: { color: '#FFF', fontWeight: '900', fontSize: 16 }
});

export default PrecisionFarmingScreen;
