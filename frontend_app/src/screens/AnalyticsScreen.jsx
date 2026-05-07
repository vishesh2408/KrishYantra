import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Dimensions, ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ChevronLeft, BarChart3, Cloud, TrendingUp, Layers,
    Thermometer, CloudRain, Wind, Leaf, Activity,
    Droplets, RefreshCw, Zap, Sprout
} from 'lucide-react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import axios from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 48;

// Helpers to get dynamic chart config
const getChartConfig = (colors, isDark) => ({
    backgroundColor: colors.surface,
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalCount: 0,
    color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
    labelColor: (opacity = 1) => colors.textSecondary,
    style: { borderRadius: 16 },
    propsForDots: { r: '3', strokeWidth: '1.5', stroke: '#10B981' },
    propsForBackgroundLines: { strokeDasharray: '', stroke: isDark ? 'rgba(255,255,255,0.1)' : '#F1F5F9', strokeWidth: 1 },
});

const getBlueChartConfig = (colors, isDark) => ({
    ...getChartConfig(colors, isDark),
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    propsForDots: { r: '3', strokeWidth: '1.5', stroke: '#3B82F6' },
});

const getRoseChartConfig = (colors, isDark) => ({
    ...getChartConfig(colors, isDark),
    color: (opacity = 1) => `rgba(244, 63, 94, ${opacity})`,
    propsForDots: { r: '3', strokeWidth: '1.5', stroke: '#F43F5E' },
});

// ================
// STAT CARD
// ================
const StatCard = ({ icon, label, value, color, themeColors }) => (
    <View style={[styles.statCard, { borderLeftColor: color, backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
        <View style={[styles.statIconBox, { backgroundColor: color + '18' }]}>
            {icon}
        </View>
        <Text style={[styles.statValue, { color: themeColors.text }]} numberOfLines={1}>{value}</Text>
        <Text style={[styles.statLabel, { color: themeColors.textSecondary }]} numberOfLines={1}>{label}</Text>
    </View>
);

const TwoToneTitle = ({ title, style, accentColor = '#059669' }) => {
    const words = title.split(' ');
    if (words.length < 2) return <Text style={style}>{title}</Text>;
    const firstPart = words.slice(0, -1).join(' ');
    const lastWord = words[words.length - 1];
    return (
        <Text style={style}>
            {firstPart} <Text style={{ color: accentColor }}>{lastWord}</Text>
        </Text>
    );
};

// ================
// CHART SECTION CARD
// ================
const ChartCard = ({ title, subtitle, icon, children, themeColors }) => (
    <View style={[styles.chartCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
        <View style={[styles.chartCardHeader, { borderBottomColor: themeColors.border }]}>
            <View style={[styles.chartIconBox, { backgroundColor: themeColors.inputBg }]}>{icon}</View>
            <View style={{ flex: 1 }}>
                <TwoToneTitle title={title} style={[styles.chartTitle, { color: themeColors.text }]} />
                {subtitle && <Text style={[styles.chartSubtitle, { color: themeColors.textSecondary }]}>{subtitle}</Text>}
            </View>
        </View>
        <View style={styles.chartBody}>{children}</View>
    </View>
);

// ================
// EMPTY STATE
// ================
const EmptyState = ({ icon, title, desc, themeColors }) => (
    <View style={styles.emptyState}>
        <View style={[styles.emptyIconBox, { backgroundColor: themeColors.inputBg }]}>{icon}</View>
        <Text style={[styles.emptyTitle, { color: themeColors.text }]}>{title}</Text>
        <Text style={[styles.emptyDesc, { color: themeColors.textSecondary }]}>{desc}</Text>
    </View>
);

// ================
// TAB BUTTON
// ================
const TabButton = ({ active, onPress, icon, label, themeColors }) => (
    <TouchableOpacity
        onPress={onPress}
        style={[styles.tabButton, { backgroundColor: themeColors.surface, borderColor: themeColors.border }, active && styles.tabButtonActive]}
    >
        {icon}
        <Text style={[styles.tabLabel, { color: themeColors.textSecondary }, active && styles.tabLabelActive]}>{label}</Text>
    </TouchableOpacity>
);

// ================
// MAIN SCREEN
// ================
const AnalyticsScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const { translations, language } = useLanguage();
    const t = useMemo(() => translations?.analytics || {}, [translations]);
    const [activeTab, setActiveTab] = useState('weather');
    const [weather, setWeather] = useState(null);
    const [yieldRecords, setYieldRecords] = useState([]);
    const [soilRecords, setSoilRecords] = useState([]);
    const [fertilizerRecords, setFertilizerRecords] = useState([]);
    const [diseaseRecords, setDiseaseRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const dynamicChartConfig = getChartConfig(colors, isDark);
    const dynamicBlueChartConfig = getBlueChartConfig(colors, isDark);
    const dynamicRoseChartConfig = getRoseChartConfig(colors, isDark);

    const fetchData = useCallback(async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            const [weatherRes, yieldRes, soilRes, fertRes, diseaseRes] = await Promise.allSettled([
                axios.get(`${API_URL}/weather/detailed?lat=28.61&lon=77.20`),
                token ? axios.get(`${API_URL}/yield`, { headers }) : Promise.resolve(null),
                token ? axios.get(`${API_URL}/soil`, { headers }) : Promise.resolve(null),
                token ? axios.get(`${API_URL}/ai/fertilizer-history`, { headers }) : Promise.resolve(null),
                token ? axios.get(`${API_URL}/ai/disease-history`, { headers }) : Promise.resolve(null),
            ]);

            if (weatherRes.status === 'fulfilled' && weatherRes.value?.data?.success) {
                setWeather(weatherRes.value.data.data);
            }
            if (yieldRes.status === 'fulfilled' && yieldRes.value?.data?.success) {
                setYieldRecords(yieldRes.value.data.data || []);
            }
            if (soilRes.status === 'fulfilled' && soilRes.value?.data?.success) {
                setSoilRecords(soilRes.value.data.data || []);
            }
            if (fertRes.status === 'fulfilled' && fertRes.value?.data?.success) {
                setFertilizerRecords(fertRes.value.data.data || []);
            }
            if (diseaseRes.status === 'fulfilled' && diseaseRes.value?.data?.success) {
                setDiseaseRecords(diseaseRes.value.data.data || []);
            }
        } catch (err) {
            console.log('Analytics fetch error:', err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchData();
    }, [fetchData]);

    // Stats
    const stats = useMemo(() => {
        const avgTemp = weather?.forecast?.length
            ? (weather.forecast.reduce((a, d) => a + d.avgtemp_c, 0) / weather.forecast.length).toFixed(1)
            : '--';
        const totalRain = weather?.forecast?.reduce((a, d) => a + d.totalprecip_mm, 0)?.toFixed(1) || '0';
        const avgYield = yieldRecords.length
            ? (yieldRecords.reduce((a, r) => a + r.predictedYield, 0) / yieldRecords.length).toFixed(1)
            : '--';
        const avgPH = soilRecords.length
            ? (soilRecords.reduce((a, r) => a + r.ph, 0) / soilRecords.length).toFixed(1)
            : '--';

        const fertMap = {};
        fertilizerRecords.forEach(f => {
            const name = f.fertilizerRecommended || 'Unknown';
            fertMap[name] = (fertMap[name] || 0) + 1;
        });
        const topFert = Object.entries(fertMap).sort((a,b) => b[1]-a[1])[0]?.[0] || '--';

        const diseaseMap = {};
        diseaseRecords.forEach(d => {
            const name = d.diseaseName || t.stats?.healthy || 'Healthy';
            diseaseMap[name] = (diseaseMap[name] || 0) + 1;
        });
        const topDisease = Object.entries(diseaseMap).sort((a,b) => b[1]-a[1])[0]?.[0] || '--';

        return { 
            avgTemp, totalRain, avgYield, avgPH, topFert, topDisease,
            yieldCount: yieldRecords.length, 
            soilCount: soilRecords.length,
            fertCount: fertilizerRecords.length,
            diseaseCount: diseaseRecords.length
        };
    }, [weather, yieldRecords, soilRecords, fertilizerRecords, diseaseRecords, t.stats?.healthy]);

    // ================
    // WEATHER CHARTS DATA
    // ================
    const weatherTempData = useMemo(() => {
        if (!weather?.forecast?.length) return null;
        const hours = [];
        weather.forecast.forEach(day => {
            (day.hours || []).forEach(h => hours.push(h));
        });
        if (!hours.length) return null;
        // Take every 2nd hour for readability
        const filtered = hours.filter((_, i) => i % 2 === 0).slice(0, 12);
        return {
            labels: filtered.map(h => h.time?.slice(0, 5) || ''),
            datasets: [{ data: filtered.map(h => h.temp_c || 0), color: (o = 1) => `rgba(245, 158, 11, ${o})`, strokeWidth: 2 }],
            legend: [t.stats?.avgTemp || 'Temperature °C']
        };
    }, [weather, t.stats?.avgTemp]);

    const weatherHumidityData = useMemo(() => {
        if (!weather?.forecast?.length) return null;
        const hours = [];
        weather.forecast.forEach(day => {
            (day.hours || []).forEach(h => hours.push(h));
        });
        if (!hours.length) return null;
        const filtered = hours.filter((_, i) => i % 2 === 0).slice(0, 12);
        return {
            labels: filtered.map(h => h.time?.slice(0, 5) || ''),
            datasets: [{ data: filtered.map(h => h.humidity || 0), color: (o = 1) => `rgba(59, 130, 246, ${o})`, strokeWidth: 2 }],
            legend: [t.stats?.humidity || 'Humidity %']
        };
    }, [weather, t.stats?.humidity]);

    const rainfallData = useMemo(() => {
        if (!weather?.forecast?.length) return null;
        const locale = language === 'hi' ? 'hi-IN' : 'en-US';
        return {
            labels: weather.forecast.map(d => new Date(d.date).toLocaleDateString(locale, { weekday: 'short' })),
            datasets: [{ data: weather.forecast.map(d => d.totalprecip_mm || 0.1) }],
        };
    }, [weather, language]);

    // ================
    // YIELD CHARTS DATA
    // ================
    const yieldLineData = useMemo(() => {
        if (!yieldRecords.length) return null;
        const sorted = [...yieldRecords].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-10);
        return {
            labels: sorted.map((r, i) => `#${i + 1}`),
            datasets: [{ data: sorted.map(r => r.predictedYield || 0), color: (o = 1) => `rgba(16, 185, 129, ${o})`, strokeWidth: 2 }],
            legend: [t.stats?.avgYield || 'Predicted Yield (tons)']
        };
    }, [yieldRecords, t.stats?.avgYield]);

    const cropPieData = useMemo(() => {
        if (!yieldRecords.length) return null;
        const counts = {};
        yieldRecords.forEach(r => {
            const crop = r.crop || r.cropType || t.stats?.other || 'Other';
            counts[crop] = (counts[crop] || 0) + 1;
        });
        const colorsLib = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count], i) => ({
            name, population: count, color: colorsLib[i % colorsLib.length], legendFontColor: colors.textSecondary, legendFontSize: 12
        }));
    }, [yieldRecords, t.stats?.other, colors.textSecondary]);

    const seasonBarData = useMemo(() => {
        if (!yieldRecords.length) return null;
        const seasonYields = {};
        yieldRecords.forEach(r => {
            const season = r.season || t.stats?.other || 'Other';
            if (!seasonYields[season]) seasonYields[season] = [];
            seasonYields[season].push(r.predictedYield || 0);
        });
        const seasons = Object.keys(seasonYields);
        if (!seasons.length) return null;
        return {
            labels: seasons.map(s => t.stats?.[s.toLowerCase()] || s.slice(0, 6)),
            datasets: [{ data: seasons.map(s => +(seasonYields[s].reduce((a, b) => a + b, 0) / seasonYields[s].length).toFixed(1)) }],
        };
    }, [yieldRecords, t.stats]);

    // ================
    // SOIL CHARTS DATA
    // ================
    const npkData = useMemo(() => {
        if (!soilRecords.length) return null;
        const sorted = [...soilRecords].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-8);
        return {
            labels: sorted.map((_, i) => `T${i + 1}`),
            datasets: [
                { data: sorted.map(r => r.nitrogen || 0), color: (o = 1) => `rgba(16, 185, 129, ${o})`, strokeWidth: 2 },
                { data: sorted.map(r => r.phosphorus || 0), color: (o = 1) => `rgba(245, 158, 11, ${o})`, strokeWidth: 2 },
                { data: sorted.map(r => r.potassium || 0), color: (o = 1) => `rgba(139, 92, 246, ${o})`, strokeWidth: 2 },
            ],
            legend: [t.stats?.n || 'Nitrogen', t.stats?.p || 'Phosphorus', t.stats?.k || 'Potassium']
        };
    }, [soilRecords, t.stats]);

    const phBarData = useMemo(() => {
        if (!soilRecords.length) return null;
        const ranges = { '<6': 0, '6-6.5': 0, '6.5-7.5': 0, '7.5-8': 0, '>8': 0 };
        soilRecords.forEach(r => {
            if (r.ph < 6) ranges['<6']++;
            else if (r.ph < 6.5) ranges['6-6.5']++;
            else if (r.ph <= 7.5) ranges['6.5-7.5']++;
            else if (r.ph <= 8) ranges['7.5-8']++;
            else ranges['>8']++;
        });
        const active = Object.entries(ranges).filter(([, v]) => v > 0);
        if (!active.length) return null;
        return {
            labels: active.map(([l]) => l),
            datasets: [{ data: active.map(([, v]) => v || 0.1) }],
        };
    }, [soilRecords]);

    const cropRecPieData = useMemo(() => {
        if (!soilRecords.length) return null;
        const counts = {};
        soilRecords.forEach(r => {
            const crop = r.cropRecommended || r.correctedCrop || 'Unknown';
            counts[crop] = (counts[crop] || 0) + 1;
        });
        const colorsLib = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count], i) => ({
            name, population: count, color: colorsLib[i % colorsLib.length], legendFontColor: colors.textSecondary, legendFontSize: 12
        }));
    }, [soilRecords, colors]);

    // ================
    // FERTILIZER CHARTS DATA
    // ================
    const fertTimelineData = useMemo(() => {
        if (!fertilizerRecords.length) return null;
        const sorted = [...fertilizerRecords].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-8);
        return {
            labels: sorted.map((_, i) => `T${i + 1}`),
            datasets: [{ data: sorted.map(r => r.nitrogen || 0), color: (o = 1) => `rgba(99, 102, 241, ${o})`, strokeWidth: 2 }],
            legend: [t.stats?.n || 'Nitrogen Level']
        };
    }, [fertilizerRecords, t.stats?.n]);

    const fertDistPieData = useMemo(() => {
        if (!fertilizerRecords.length) return null;
        const counts = {};
        fertilizerRecords.forEach(r => {
            const fert = r.fertilizerRecommended || r.correctedFertilizer || 'Unknown';
            counts[fert] = (counts[fert] || 0) + 1;
        });
        const colorsLib = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count], i) => ({
            name, population: count, color: colorsLib[i % colorsLib.length], legendFontColor: colors.textSecondary, legendFontSize: 12
        }));
    }, [fertilizerRecords, colors]);

    // ================
    // DISEASE CHARTS DATA
    // ================
    const diseaseConfidenceData = useMemo(() => {
        if (!diseaseRecords.length) return null;
        const sorted = [...diseaseRecords].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-10);
        return {
            labels: sorted.map((_, i) => `S${i + 1}`),
            datasets: [{ data: sorted.map(r => (r.confidence || 0) * 100), color: (o = 1) => `rgba(244, 63, 94, ${o})`, strokeWidth: 2 }],
            legend: [t.charts?.confidenceAccuracy || 'Accuracy %']
        };
    }, [diseaseRecords, t.charts?.confidenceAccuracy]);

    const diseasePrevPieData = useMemo(() => {
        if (!diseaseRecords.length) return null;
        const counts = {};
        diseaseRecords.forEach(r => {
            const name = r.diseaseName || t.stats?.healthy || 'Healthy';
            counts[name] = (counts[name] || 0) + 1;
        });
        const colorsLib = ['#F43F5E', '#F59E0B', '#3B82F6', '#10B981', '#8B5CF6'];
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count], i) => ({
            name, population: count, color: colorsLib[i % colorsLib.length], legendFontColor: colors.textSecondary, legendFontSize: 12
        }));
    }, [diseaseRecords, colors, t.stats?.healthy]);

    // ================
    // RENDER
    // ================
    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity 
                    onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Dashboard')} 
                    style={[styles.backBtn, { backgroundColor: colors.inputBg }]}
                >
                    <ChevronLeft size={22} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <TwoToneTitle title={t.title || 'Analytics & Insights'} style={[styles.headerTitle, { color: colors.text }]} />
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{t.subtitle || 'Weather, Yield & Soil Charts'}</Text>
                </View>
                <TouchableOpacity onPress={onRefresh} style={[styles.refreshBtn, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                    <RefreshCw size={18} color="#10B981" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.loaderBox}>
                    <ActivityIndicator size="large" color="#10B981" />
                    <Text style={[styles.loaderText, { color: colors.textSecondary }]}>{t.loading || 'Loading analytics...'}</Text>
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />}
                >
                    {/* Summary Stats Grid */}
                    <View style={styles.statsGrid}>
                        <StatCard icon={<Thermometer size={16} color="#F59E0B" />} label={t.stats?.avgTemp || "Avg Temp"} value={`${stats.avgTemp}°C`} color="#F59E0B" themeColors={colors} />
                        <StatCard icon={<Sprout size={16} color="#F43F5E" />} label={t.stats?.topDisease || "Top Disease"} value={stats.topDisease} color="#F43F5E" themeColors={colors} />
                        <StatCard icon={<TrendingUp size={16} color="#10B981" />} label={t.stats?.avgYield || "Avg Yield"} value={`${stats.avgYield}t`} color="#10B981" themeColors={colors} />
                        <StatCard icon={<Zap size={16} color="#6366F1" />} label={t.stats?.topFert || "Top Fert"} value={stats.topFert} color="#6366F1" themeColors={colors} />
                        <StatCard icon={<Activity size={16} color="#8B5CF6" />} label={t.stats?.avgPH || "Avg pH"} value={stats.avgPH} color="#8B5CF6" themeColors={colors} />
                        <StatCard icon={<Layers size={16} color="#14B8A6" />} label={t.stats?.totalScans || "Total Scans"} value={String(stats.yieldCount + stats.soilCount + stats.fertCount + stats.diseaseCount)} color="#14B8A6" themeColors={colors} />
                    </View>

                    {/* Tabs */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabRow}>
                    <TabButton active={activeTab === 'weather'} onPress={() => setActiveTab('weather')} icon={<Cloud size={12} color={activeTab === 'weather' ? '#FFF' : colors.textSecondary} />} label={t.tabs?.weather || "Weather"} themeColors={colors} />
                    <TabButton active={activeTab === 'yield'} onPress={() => setActiveTab('yield')} icon={<TrendingUp size={12} color={activeTab === 'yield' ? '#FFF' : colors.textSecondary} />} label={t.tabs?.yield || "Yield"} themeColors={colors} />
                    <TabButton active={activeTab === 'soil'} onPress={() => setActiveTab('soil')} icon={<Layers size={12} color={activeTab === 'soil' ? '#FFF' : colors.textSecondary} />} label={t.tabs?.soil || "Crop"} themeColors={colors} />
                    <TabButton active={activeTab === 'fertilizer'} onPress={() => setActiveTab('fertilizer')} icon={<Zap size={12} color={activeTab === 'fertilizer' ? '#FFF' : colors.textSecondary} />} label={t.tabs?.fertilizer || "Fertilizer"} themeColors={colors} />
                    <TabButton active={activeTab === 'disease'} onPress={() => setActiveTab('disease')} icon={<Sprout size={12} color={activeTab === 'disease' ? '#FFF' : colors.textSecondary} />} label={t.tabs?.disease || "Disease"} themeColors={colors} />
                    </ScrollView>

                    {/* ======== WEATHER TAB ======== */}
                    {activeTab === 'weather' && (
                        <View>
                            <ChartCard title={t.charts?.tempTrend || "Temperature Trend"} subtitle={t.charts?.tempSub || "Hourly forecast"} icon={<Thermometer size={18} color="#F59E0B" />} themeColors={colors}>
                                {weatherTempData ? (
                                    <LineChart
                                        data={weatherTempData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={{ ...dynamicChartConfig, color: (o = 1) => `rgba(245, 158, 11, ${o})`, propsForDots: { r: '3', strokeWidth: '1.5', stroke: '#F59E0B' } }}
                                        bezier
                                        style={styles.chartStyle}
                                    />
                                ) : (
                                    <EmptyState icon={<Cloud size={24} color={colors.textSecondary} />} title={t.empty?.noWeather || "No Weather Data"} desc={t.empty?.weatherLoad || "Weather data is loading..."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.humTrend || "Humidity Trend"} subtitle={t.charts?.humSub || "Hourly humidity %"} icon={<Droplets size={18} color="#3B82F6" />} themeColors={colors}>
                                {weatherHumidityData ? (
                                    <LineChart
                                        data={weatherHumidityData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={dynamicBlueChartConfig}
                                        bezier
                                        style={styles.chartStyle}
                                    />
                                ) : (
                                    <EmptyState icon={<Droplets size={24} color={colors.textSecondary} />} title={t.empty?.noHum || "No Humidity Data"} desc={t.empty?.humLoad || "Humidity data is loading..."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.rainFore || "Rainfall Forecast"} subtitle={t.charts?.rainSub || "Precipitation per day"} icon={<CloudRain size={18} color="#6366F1" />} themeColors={colors}>
                                {rainfallData ? (
                                    <BarChart
                                        data={rainfallData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={{ ...dynamicBlueChartConfig, color: (o = 1) => `rgba(99, 102, 241, ${o})` }}
                                        style={styles.chartStyle}
                                        showValuesOnTopOfBars
                                    />
                                ) : (
                                    <EmptyState icon={<CloudRain size={24} color={colors.textSecondary} />} title={t.empty?.noRain || "No Rainfall Data"} desc={t.empty?.rainLoad || "Rainfall data is loading..."} themeColors={colors} />
                                )}
                            </ChartCard>
                        </View>
                    )}

                    {/* ======== YIELD TAB ======== */}
                    {activeTab === 'yield' && (
                        <View>
                            <ChartCard title={t.charts?.yieldPred || "Yield Predictions"} subtitle={t.charts?.yieldSub || "Your prediction history"} icon={<TrendingUp size={18} color="#10B981" />} themeColors={colors}>
                                {yieldLineData ? (
                                    <LineChart
                                        data={yieldLineData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={dynamicChartConfig}
                                        bezier
                                        style={styles.chartStyle}
                                    />
                                ) : (
                                    <EmptyState icon={<TrendingUp size={24} color={colors.textSecondary} />} title={t.empty?.noYield || "No Yield Data"} desc={t.empty?.yieldAction || "Predict yields on the Yield Predictor to see analytics."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.cropDist || "Crop Distribution"} subtitle={t.charts?.cropSub || "Crops predicted"} icon={<Leaf size={18} color="#F59E0B" />} themeColors={colors}>
                                {cropPieData ? (
                                    <PieChart
                                        data={cropPieData}
                                        width={CHART_WIDTH}
                                        height={200}
                                        chartConfig={dynamicChartConfig}
                                        accessor="population"
                                        backgroundColor="transparent"
                                        paddingLeft="10"
                                        style={styles.chartStyle}
                                    />
                                ) : (
                                    <EmptyState icon={<Leaf size={24} color={colors.textSecondary} />} title={t.empty?.noCrop || "No Crop Data"} desc={t.empty?.cropAction || "Predict yields to see crop distribution."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.yieldSeason || "Yield by Season"} subtitle={t.charts?.yieldSeasonSub || "Average yield per season"} icon={<BarChart3 size={18} color="#8B5CF6" />} themeColors={colors}>
                                {seasonBarData ? (
                                    <BarChart
                                        data={seasonBarData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={{ ...dynamicChartConfig, color: (o = 1) => `rgba(139, 92, 246, ${o})` }}
                                        style={styles.chartStyle}
                                        showValuesOnTopOfBars
                                    />
                                ) : (
                                    <EmptyState icon={<BarChart3 size={24} color={colors.textSecondary} />} title={t.empty?.noSeason || "No Season Data"} desc={t.empty?.seasonAction || "Add more yield predictions to see seasonal trends."} themeColors={colors} />
                                )}
                            </ChartCard>
                        </View>
                    )}

                    {/* ======== SOIL TAB ======== */}
                    {activeTab === 'soil' && (
                        <View>
                            <ChartCard title={t.charts?.npkTrend || "NPK Nutrient Trends"} subtitle={t.charts?.npkSub || "Nitrogen, Phosphorus & Potassium"} icon={<Layers size={18} color="#10B981" />} themeColors={colors}>
                                {npkData ? (
                                    <LineChart
                                        data={npkData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={dynamicChartConfig}
                                        bezier
                                        style={styles.chartStyle}
                                    />
                                ) : (
                                    <EmptyState icon={<Layers size={24} color={colors.textSecondary} />} title={t.empty?.noSoil || "No Soil Data"} desc={t.empty?.soilAction || "Get crop recommendations to see soil analytics."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.phDist || "pH Distribution"} subtitle={t.charts?.phSub || "Acidity / alkalinity of tests"} icon={<Droplets size={18} color="#EF4444" />} themeColors={colors}>
                                {phBarData ? (
                                    <BarChart
                                        data={phBarData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={{ ...dynamicChartConfig, color: (o = 1) => `rgba(239, 68, 68, ${o})` }}
                                        style={styles.chartStyle}
                                        showValuesOnTopOfBars
                                    />
                                ) : (
                                    <EmptyState icon={<Droplets size={24} color={colors.textSecondary} />} title={t.empty?.noPH || "No pH Data"} desc={t.empty?.phAction || "Add soil records to see pH distribution."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.recCrops || "Recommended Crops"} subtitle={t.charts?.recCropsSub || "Most recommended from analysis"} icon={<Leaf size={18} color="#EC4899" />} themeColors={colors}>
                                {cropRecPieData ? (
                                    <PieChart 
                                        data={cropRecPieData} 
                                        width={CHART_WIDTH} 
                                        height={180} 
                                        chartConfig={dynamicChartConfig} 
                                        accessor="population" 
                                        backgroundColor="transparent" 
                                        paddingLeft="0" 
                                        center={[10, 0]} 
                                    />
                                ) : (
                                    <EmptyState icon={<Leaf size={24} color={colors.textSecondary} />} title={t.empty?.noRec || "No Recommendation Data"} desc={t.empty?.recAction || "Get soil recommendations to see crop breakdown."} themeColors={colors} />
                                )}
                            </ChartCard>
                        </View>
                    )}

                    {/* ======== FERTILIZER TAB ======== */}
                    {activeTab === 'fertilizer' && (
                        <View>
                            <ChartCard title={t.charts?.fertHistory || "Nitrogen History"} subtitle={t.charts?.fertSub || "Recent nutrient levels"} icon={<Zap size={18} color="#6366F1" />} themeColors={colors}>
                                {fertTimelineData ? (
                                    <BarChart
                                        data={fertTimelineData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={{ ...dynamicChartConfig, color: (o = 1) => `rgba(99, 102, 241, ${o})` }}
                                        style={styles.chartStyle}
                                        showValuesOnTopOfBars
                                    />
                                ) : (
                                    <EmptyState icon={<Zap size={24} color={colors.textSecondary} />} title={t.empty?.noFert || "No Fertilizer Data"} desc={t.empty?.fertAction || "Predict fertilizer to see nutritional history."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.commonSupport || "Common Support"} subtitle={t.charts?.supportSub || "Top fertilizers recommended"} icon={<Layers size={18} color="#10B981" />} themeColors={colors}>
                                {fertDistPieData ? (
                                    <PieChart 
                                        data={fertDistPieData} 
                                        width={CHART_WIDTH} 
                                        height={180} 
                                        chartConfig={dynamicChartConfig} 
                                        accessor="population" 
                                        backgroundColor="transparent" 
                                        paddingLeft="0" 
                                        center={[10, 0]} 
                                    />
                                ) : (
                                    <EmptyState icon={<Layers size={24} color={colors.textSecondary} />} title={t.empty?.noDist || "No Distribution Data"} desc={t.empty?.distAction || "Use Fertilizer Advisor to see trends."} themeColors={colors} />
                                )}
                            </ChartCard>
                        </View>
                    )}

                    {/* ======== DISEASE TAB ======== */}
                    {activeTab === 'disease' && (
                        <View>
                            <ChartCard title={t.charts?.detectionAccuracy || "Detection Accuracy"} subtitle={t.charts?.accuracySub || "Historical confidence levels %"} icon={<Activity size={18} color="#F43F5E" />} themeColors={colors}>
                                {diseaseConfidenceData ? (
                                    <LineChart
                                        data={diseaseConfidenceData}
                                        width={CHART_WIDTH}
                                        height={220}
                                        chartConfig={dynamicRoseChartConfig}
                                        bezier
                                        style={styles.chartStyle}
                                    />
                                ) : (
                                    <EmptyState icon={<Activity size={24} color={colors.textSecondary} />} title={t.empty?.noConfidence || "No Confidence Data"} desc={t.empty?.confidenceAction || "Scan crops to track diagnostic accuracy."} themeColors={colors} />
                                )}
                            </ChartCard>

                            <ChartCard title={t.charts?.pathologyBreakdown || "Pathology Breakdown"} subtitle={t.charts?.pathologySub || "Distribution of detected diseases"} icon={<Sprout size={18} color="#F59E0B" />} themeColors={colors}>
                                {diseasePrevPieData ? (
                                    <PieChart 
                                        data={diseasePrevPieData} 
                                        width={CHART_WIDTH} 
                                        height={180} 
                                        chartConfig={dynamicChartConfig} 
                                        accessor="population" 
                                        backgroundColor="transparent" 
                                        paddingLeft="0" 
                                        center={[10, 0]} 
                                    />
                                ) : (
                                    <EmptyState icon={<Sprout size={24} color={colors.textSecondary} />} title={t.empty?.noPathology || "No Disease History"} desc={t.empty?.pathologyAction || "Monitor crop health to see prevalence stats."} themeColors={colors} />
                                )}
                            </ChartCard>
                        </View>
                    )}

                    <View style={{ height: 40 }} />
                </ScrollView>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
    backBtn: { padding: 8, borderRadius: 10, marginRight: 12 },
    headerTitle: { fontSize: 18, fontWeight: '800' },
    headerSubtitle: { fontSize: 12, fontWeight: '500', marginTop: 2 },
    refreshBtn: { padding: 10, borderRadius: 12 },
    scrollContent: { padding: 16 },
    loaderBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
    loaderText: { fontSize: 14, fontWeight: '600' },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', gap: 7, marginBottom: 20 },
    statCard: { borderRadius: 16, paddingVertical: 10, paddingHorizontal: 4, width: (SCREEN_WIDTH - 48) / 3, borderLeftWidth: 3, shadowColor: '#000', shadowOpacity: 0.03, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 1, alignItems: 'center', borderWidth: 1 },
    statIconBox: { width: 22, height: 22, borderRadius: 7, justifyContent: 'center', alignItems: 'center', marginBottom: 5 },
    statValue: { fontSize: 12, fontWeight: '800', textAlign: 'center' },
    statLabel: { fontSize: 7.5, fontWeight: '700', marginTop: 1, textAlign: 'center', opacity: 0.8 },
    tabScroll: { marginBottom: 16, marginHorizontal: -16, paddingHorizontal: 16 },
    tabRow: { flexDirection: 'row', gap: 6, paddingRight: 32 },
    tabButton: { minWidth: 65, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 7, paddingHorizontal: 6, borderRadius: 12, borderWidth: 1 },
    tabButtonActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
    tabLabel: { fontSize: 10, fontWeight: '700' },
    tabLabelActive: { color: '#FFF' },
    chartCard: { borderRadius: 20, marginBottom: 16, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.03, shadowOffset: { width: 0, height: 2 }, shadowRadius: 10, elevation: 1 },
    chartCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1 },
    chartIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    chartTitle: { fontSize: 15, fontWeight: '700' },
    chartSubtitle: { fontSize: 11, fontWeight: '500', marginTop: 2 },
    chartBody: { paddingHorizontal: 8, paddingVertical: 12, alignItems: 'center' },
    chartStyle: { borderRadius: 12 },
    emptyState: { alignItems: 'center', paddingVertical: 30 },
    emptyIconBox: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    emptyTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
    emptyDesc: { fontSize: 12, textAlign: 'center', maxWidth: 240 },
});

export default AnalyticsScreen;
