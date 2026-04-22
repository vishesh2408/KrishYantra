import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    ActivityIndicator, Animated, Platform, PermissionsAndroid,
    Image, Dimensions
} from 'react-native';
import {
    MapPin, RefreshCw, Droplets, Wind, Eye, Cloud,
    Sun, CloudRain, Sunrise, Sunset, Moon, Gauge,
    Navigation, Thermometer, Zap, ChevronRight
} from 'lucide-react-native';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';
import { API_URL } from '../config';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const WeatherDashboard = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [locationLoading, setLocationLoading] = useState(false);
    const [coords, setCoords] = useState({ lat: 28.61, lon: 77.20 });
    const [activeDay, setActiveDay] = useState(0);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const fetchWeather = useCallback(async (lat, lon) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_URL}/weather/detailed?lat=${lat}&lon=${lon}`);
            if (response.data.success) {
                setWeather(response.data.data);
                Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
            } else {
                setError(response.data.error || 'Weather data unavailable');
            }
        } catch (err) {
            console.error('Weather fetch failed:', err.response?.data || err.message);
            const serverError = err.response?.data?.error;
            setError(serverError || 'Weather service unavailable');
            if (serverError) showToast(serverError, 'error');
        } finally {
            setLoading(false);
        }
    }, [fadeAnim, showToast]);

    const handleCurrentLocation = useCallback(async () => {
        setLocationLoading(true);
        if (Platform.OS === 'android') {
            try {
                const hasPermission = await PermissionsAndroid.check(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                );

                const getLocation = () => {
                    Geolocation.getCurrentPosition(
                        (position) => {
                            const { latitude, longitude } = position.coords;
                            setCoords({ lat: latitude, lon: longitude });
                            setLocationLoading(false);
                            showToast("Location updated!", 'info');
                        },
                        (error) => {
                            console.log(error.code, error.message);
                            setLocationLoading(false);
                            let msg = "Could not fetch location.";
                            if (error.code === 3) msg = "Location timed out. Try again.";
                            if (error.code === 2) msg = "Enable GPS.";
                            if (error.code === 1) msg = "Location denied.";
                            showToast(msg, 'error');
                        },
                        { enableHighAccuracy: true, timeout: 60000, maximumAge: 10000, showLocationDialog: true, forceRequestLocation: true }
                    );
                };

                if (hasPermission) {
                    getLocation();
                } else {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                        {
                            title: "Location Permission",
                            message: "KrishYantra needs location access to show local weather.",
                            buttonPositive: "OK"
                        }
                    );
                    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                        getLocation();
                    } else {
                        setLocationLoading(false);
                        showToast("Location permission required.", 'error');
                    }
                }
            } catch (err) {
                // Activity not attached yet — silently ignore
                console.log('Location not available yet:', err.message);
                setLocationLoading(false);
            }
        } else {
            // iOS fallback
            Geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setCoords({ lat: latitude, lon: longitude });
                    setLocationLoading(false);
                },
                () => { setLocationLoading(false); },
                { enableHighAccuracy: true, timeout: 60000, maximumAge: 10000 }
            );
        }
    }, [showToast]);

    // Auto-detect location after Activity is fully attached (3s delay)
    useEffect(() => {
        const timer = setTimeout(() => {
            handleCurrentLocation();
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    // Fetch weather whenever coords change
    useEffect(() => { fetchWeather(coords.lat, coords.lon); }, [coords, fetchWeather]);

    const getGradientColors = (condition) => {
        const c = condition?.toLowerCase() || '';
        if (c.includes('rain') || c.includes('drizzle')) return ['#3B82F6', '#06B6D4'];
        if (c.includes('cloud') || c.includes('overcast')) return ['#64748B', '#94A3B8'];
        if (c.includes('snow')) return ['#93C5FD', '#818CF8'];
        if (c.includes('thunder')) return ['#7C3AED', '#6366F1'];
        if (c.includes('mist') || c.includes('fog')) return ['#9CA3AF', '#D1D5DB'];
        return ['#F59E0B', '#F97316'];
    };

    const formatDay = (dateStr) => {
        const d = new Date(dateStr);
        const today = new Date();
        if (d.toDateString() === today.toDateString()) return 'Today';
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const getFarmingTip = (day) => {
        if (day.daily_chance_of_rain > 60) return "🌧️ High rainfall expected. Avoid spraying pesticides. Ensure proper drainage.";
        if (day.maxtemp_c > 38) return "🔥 Extreme heat. Water crops early morning or late evening. Mulch soil.";
        if (day.avghumidity > 80) return "💧 High humidity. Watch for fungal diseases. Ventilate greenhouses.";
        return "🌾 Good conditions for field work. Ideal for sowing or applying fertilizers.";
    };

    if (loading) {
        return (
            <View style={[s.loadingContainer, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                <ActivityIndicator size="large" color="#059669" />
                <Text style={[s.loadingText, { color: isDark ? '#A7F3D0' : '#059669' }]}>Loading Weather...</Text>
            </View>
        );
    }

    if (error || !weather) {
        return (
            <View style={s.errorContainer}>
                <Text style={s.errorText}>{error || 'Weather unavailable'}</Text>
                <TouchableOpacity onPress={() => fetchWeather(coords.lat, coords.lon)} style={s.retryBtn}>
                    <Text style={s.retryText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const { current, location: loc, forecast } = weather;
    const gradientColors = getGradientColors(current.condition);
    const activeForecast = forecast?.[activeDay];

    return (
        <Animated.View style={[s.container, { opacity: fadeAnim }]}>
            {/* ==================== CURRENT WEATHER HEADER ==================== */}
            <View style={[s.headerCard, { backgroundColor: gradientColors[0] }]}>
                {/* Decorative circles */}
                <View style={[s.decoCircle, { top: -40, right: -30, backgroundColor: 'rgba(255,255,255,0.08)' }]} />
                <View style={[s.decoCircle, { bottom: -30, left: -20, width: 120, height: 120, backgroundColor: 'rgba(255,255,255,0.05)' }]} />

                {/* Location Row */}
                <View style={s.locationRow}>
                    <View style={s.locationBadge}>
                        <MapPin size={12} color="#FFF" />
                        <Text style={s.locationText}>{loc.name}, {loc.region}</Text>
                    </View>
                    <View style={s.actionBtns}>
                        <TouchableOpacity onPress={handleCurrentLocation} disabled={locationLoading} style={s.actionBtn}>
                            {locationLoading ? <ActivityIndicator size="small" color="#FFF" /> : <Navigation size={14} color="#FFF" />}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => fetchWeather(coords.lat, coords.lon)} style={s.actionBtn}>
                            <RefreshCw size={14} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Temperature + Icon */}
                <View style={s.tempRow}>
                    <View>
                        <Text style={s.tempText}>{Math.round(current.temp_c)}°</Text>
                        <Text style={s.feelsLikeText}>Feels like {Math.round(current.feelslike_c)}°C</Text>
                    </View>
                    <View style={s.conditionCol}>
                        {current.icon && <Image source={{ uri: `https:${current.icon}` }} style={s.conditionIcon} />}
                        <Text style={s.conditionText}>{current.condition}</Text>
                    </View>
                </View>

                {/* Quick Stats Grid */}
                <View style={s.statsGrid}>
                    {[
                        { icon: <Droplets size={14} color="rgba(255,255,255,0.8)" />, label: 'Humidity', value: `${current.humidity}%` },
                        { icon: <Wind size={14} color="rgba(255,255,255,0.8)" />, label: 'Wind', value: `${current.wind_kph} km/h` },
                        { icon: <Eye size={14} color="rgba(255,255,255,0.8)" />, label: 'Visibility', value: `${current.vis_km} km` },
                        { icon: <Gauge size={14} color="rgba(255,255,255,0.8)" />, label: 'Pressure', value: `${current.pressure_mb} mb` },
                        { icon: <Cloud size={14} color="rgba(255,255,255,0.8)" />, label: 'Cloud', value: `${current.cloud}%` },
                        { icon: <CloudRain size={14} color="rgba(255,255,255,0.8)" />, label: 'Rain', value: `${current.precip_mm} mm` },
                        { icon: <Zap size={14} color="rgba(255,255,255,0.8)" />, label: 'UV', value: current.uv },
                        { icon: <Thermometer size={14} color="rgba(255,255,255,0.8)" />, label: 'Dew', value: `${current.dewpoint_c}°C` },
                    ].map((stat, i) => (
                        <View key={i} style={s.statBox}>
                            {stat.icon}
                            <Text style={s.statLabel}>{stat.label}</Text>
                            <Text style={s.statValue}>{stat.value}</Text>
                        </View>
                    ))}
                </View>

                <Text style={s.updatedText}>Updated: {current.last_updated}</Text>
            </View>

            {/* ==================== FORECAST DAY TABS ==================== */}
            <View style={s.tabsContainer}>
                <ScrollView horizontal nestedScrollEnabled={true} showsHorizontalScrollIndicator={false} contentContainerStyle={[s.tabsScroll, { flexDirection: 'row' }]}>
                    {forecast?.map((day, i) => (
                        <TouchableOpacity
                            key={i}
                            onPress={() => setActiveDay(i)}
                            style={[s.tab, { backgroundColor: isDark ? colors.inputBg : '#F1F5F9' }, activeDay === i && s.tabActive]}
                        >
                            <Text style={[s.tabDay, { color: isDark ? colors.textSecondary : '#64748B' }, activeDay === i && s.tabDayActive]}>{formatDay(day.date)}</Text>
                            <View style={s.tabTempRow}>
                                {day.icon && <Image source={{ uri: `https:${day.icon}` }} style={s.tabIcon} />}
                                <Text style={[s.tabTemp, activeDay === i && s.tabTempActive]}>
                                    {Math.round(day.maxtemp_c)}° / {Math.round(day.mintemp_c)}°
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* ==================== DAY DETAIL CARDS ==================== */}
            {activeForecast && (
                <View style={s.detailCardsContainer}>
                    {/* Day Summary */}
                    <View style={[s.detailCard, { backgroundColor: colors.surface, borderColor: isDark ? '#065F46' : '#D1FAE5' }]}>
                        <Text style={[s.detailCardTitle, { color: '#10B981' }]}>Day Summary</Text>
                        <DetailRow label="Condition" value={activeForecast.condition} labelColor={colors.textSecondary} valueColor={colors.text} />
                        <DetailRow label="High / Low" value={`${activeForecast.maxtemp_c}° / ${activeForecast.mintemp_c}°`} labelColor={colors.textSecondary} valueColor={colors.text} />
                        <DetailRow label="Avg Temp" value={`${activeForecast.avgtemp_c}°C`} labelColor={colors.textSecondary} valueColor={colors.text} />
                        <DetailRow label="Rain Chance" value={`${activeForecast.daily_chance_of_rain}%`} labelColor={colors.textSecondary} valueColor="#3B82F6" />
                    </View>

                    {/* Wind & Rain */}
                    <View style={[s.detailCard, { backgroundColor: colors.surface, borderColor: isDark ? '#1E40AF' : '#BFDBFE' }]}>
                        <Text style={[s.detailCardTitle, { color: '#3B82F6' }]}>Wind & Precipitation</Text>
                        <DetailRow label="Max Wind" value={`${activeForecast.maxwind_kph} km/h`} labelColor={colors.textSecondary} valueColor={colors.text} />
                        <DetailRow label="Total Rain" value={`${activeForecast.totalprecip_mm} mm`} labelColor={colors.textSecondary} valueColor={colors.text} />
                        <DetailRow label="Avg Humidity" value={`${activeForecast.avghumidity}%`} labelColor={colors.textSecondary} valueColor={colors.text} />
                        <DetailRow label="UV Index" value={activeForecast.uv} labelColor={colors.textSecondary} valueColor={colors.text} />
                    </View>

                    {/* Astro */}
                    <View style={[s.detailCard, { backgroundColor: colors.surface, borderColor: isDark ? '#92400E' : '#FDE68A' }]}>
                        <Text style={[s.detailCardTitle, { color: isDark ? '#F59E0B' : '#D97706' }]}>Sun & Moon</Text>
                        <DetailRow label="Sunrise" value={activeForecast.astro.sunrise} labelColor={colors.textSecondary} valueColor={colors.text} icon={<Sunrise size={12} color={colors.textSecondary} />} />
                        <DetailRow label="Sunset" value={activeForecast.astro.sunset} labelColor={colors.textSecondary} valueColor={colors.text} icon={<Sunset size={12} color={colors.textSecondary} />} />
                        <DetailRow label="Moon Phase" value={activeForecast.astro.moon_phase} labelColor={colors.textSecondary} valueColor={colors.text} icon={<Moon size={12} color={colors.textSecondary} />} />
                        <DetailRow label="Moonrise" value={activeForecast.astro.moonrise} labelColor={colors.textSecondary} valueColor={colors.text} />
                    </View>

                    {/* Farming Tip */}
                    <View style={[s.farmingTipCard, { backgroundColor: isDark ? '#064E3B' : '#059669' }]}>
                        <Text style={[s.farmingTipTitle, { color: isDark ? '#A7F3D0' : 'rgba(255,255,255,0.7)' }]}>🌾 Farming Tip</Text>
                        <Text style={s.farmingTipText}>{getFarmingTip(activeForecast)}</Text>
                    </View>
                </View>
            )}

            {/* ==================== HOURLY FORECAST ==================== */}
            {activeForecast?.hours && (
                <View style={[s.hourlySection, { backgroundColor: colors.background }]}>
                    <View style={s.hourlyHeader}>
                        <ChevronRight size={14} color="#059669" />
                        <Text style={[s.hourlyTitle, { color: colors.textSecondary }]}>Hourly Forecast — {formatDay(activeForecast.date)}</Text>
                    </View>
                    <ScrollView horizontal nestedScrollEnabled={true} showsHorizontalScrollIndicator={false} contentContainerStyle={[s.hourlyScroll, { flexDirection: 'row' }]}>
                        {activeForecast.hours.map((h, i) => (
                            <View key={i} style={[s.hourCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Text style={[s.hourTime, { color: colors.textSecondary }]}>{h.time}</Text>
                                {h.icon && <Image source={{ uri: `https:${h.icon}` }} style={s.hourIcon} />}
                                <Text style={[s.hourTemp, { color: colors.text }]}>{Math.round(h.temp_c)}°</Text>
                                <Text style={[s.hourCondition, { color: colors.textSecondary }]} numberOfLines={1}>{h.condition}</Text>
                                <View style={s.hourRainRow}>
                                    <Droplets size={8} color="#3B82F6" />
                                    <Text style={s.hourRain}>{h.chance_of_rain}%</Text>
                                </View>
                            </View>
                        ))}
                    </ScrollView>

                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12, marginBottom: 8 }}>
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#059669' }} />
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: isDark ? '#065F46' : '#D1FAE5' }} />
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }} />
                    </View>
                </View>
            )}
        </Animated.View>
    );
};

const DetailRow = ({ label, value, valueColor, icon, labelColor }) => (
    <View style={s.detailRow}>
        <View style={s.detailRowLeft}>
            {icon && <View style={{ marginRight: 4 }}>{icon}</View>}
            <Text style={[s.detailLabel, labelColor && { color: labelColor }]}>{label}</Text>
        </View>
        <Text style={[s.detailValue, valueColor && { color: valueColor }]}>{value}</Text>
    </View>
);

const s = StyleSheet.create({
    container: { marginBottom: 20 },

    // Loading / Error
    loadingContainer: { padding: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ECFDF5', borderRadius: 20, marginBottom: 20 },
    loadingText: { marginTop: 12, color: '#059669', fontWeight: '600', fontSize: 14 },
    errorContainer: { padding: 32, alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: '#FECACA' },
    errorText: { color: '#EF4444', fontWeight: 'bold', fontSize: 14, marginBottom: 12 },
    retryBtn: { paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#EF4444', borderRadius: 8 },
    retryText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },

    // Header
    headerCard: { borderRadius: 24, padding: 20, overflow: 'hidden', position: 'relative' },
    decoCircle: { position: 'absolute', width: 160, height: 160, borderRadius: 80 },

    locationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, zIndex: 1 },
    locationBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    locationText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
    actionBtns: { flexDirection: 'row', gap: 8 },
    actionBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },

    tempRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, zIndex: 1 },
    tempText: { fontSize: 64, fontWeight: '900', color: '#FFF', lineHeight: 70 },
    feelsLikeText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
    conditionCol: { alignItems: 'center' },
    conditionIcon: { width: 60, height: 60 },
    conditionText: { color: '#FFF', fontWeight: 'bold', fontSize: 13, textAlign: 'center', marginTop: 2 },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, zIndex: 1 },
    statBox: { width: (SCREEN_WIDTH - 80) / 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 8, alignItems: 'center' },
    statLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 9, fontWeight: '600', marginTop: 4 },
    statValue: { color: '#FFF', fontSize: 12, fontWeight: 'bold', marginTop: 2 },

    updatedText: { color: 'rgba(255,255,255,0.4)', fontSize: 10, marginTop: 12, textAlign: 'right', zIndex: 1 },

    // Forecast Tabs
    tabsContainer: { marginTop: 16 },
    tabsScroll: { gap: 10, paddingVertical: 4 },
    tab: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, backgroundColor: '#F1F5F9', minWidth: 100, alignItems: 'center' },
    tabActive: { backgroundColor: '#059669', shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    tabDay: { fontSize: 12, fontWeight: 'bold', color: '#64748B' },
    tabDayActive: { color: '#FFF' },
    tabTempRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    tabIcon: { width: 20, height: 20 },
    tabTemp: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
    tabTempActive: { color: 'rgba(255,255,255,0.8)' },

    // Detail Cards
    detailCardsContainer: { marginTop: 16, gap: 12 },
    detailCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, borderWidth: 1 },
    detailCardTitle: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
    detailRowLeft: { flexDirection: 'row', alignItems: 'center' },
    detailLabel: { color: '#64748B', fontSize: 13 },
    detailValue: { color: '#0F172A', fontSize: 13, fontWeight: 'bold' },

    // Farming Tip
    farmingTipCard: { backgroundColor: '#059669', borderRadius: 16, padding: 16 },
    farmingTipTitle: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,0.7)', marginBottom: 8 },
    farmingTipText: { color: '#FFF', fontSize: 13, lineHeight: 20 },

    // Hourly
    hourlySection: { marginTop: 16 },
    hourlyHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
    hourlyTitle: { fontSize: 12, fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', letterSpacing: 0.5 },
    hourlyScroll: { gap: 10, paddingBottom: 4 },
    hourCard: { backgroundColor: '#F8FAFC', borderRadius: 16, padding: 12, alignItems: 'center', minWidth: 80, borderWidth: 1, borderColor: '#E2E8F0' },
    hourTime: { fontSize: 11, fontWeight: 'bold', color: '#64748B', marginBottom: 6 },
    hourIcon: { width: 28, height: 28, marginBottom: 4 },
    hourTemp: { fontSize: 18, fontWeight: '900', color: '#0F172A' },
    hourCondition: { fontSize: 9, color: '#94A3B8', fontWeight: '500', marginTop: 2, maxWidth: 70, textAlign: 'center' },
    hourRainRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 6 },
    hourRain: { fontSize: 10, color: '#3B82F6', fontWeight: 'bold' },
});

export default WeatherDashboard;
