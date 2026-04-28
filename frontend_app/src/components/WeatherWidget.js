import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, TouchableOpacity, PermissionsAndroid, Platform, TextInput } from 'react-native';
import { CloudRain, Sun, Cloud, Wind, Droplets, Locate, MapPin, RefreshCw, Search, X, Edit2 } from 'lucide-react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { API_URL } from '../config';

const INITIAL_PHAGWARA_WEATHER = {
    city: 'Phagwara',
    temp: 28,
    condition: 'Clear',
    humidity: 45,
    windSpeed: 10
};

const WeatherWidget = React.memo(() => {
    const [weather, setWeather] = useState(INITIAL_PHAGWARA_WEATHER);
    const [loading, setLoading] = useState(false);
    const [coords, setCoords] = useState({ lat: 31.226, lon: 75.772 });
    const [isEditing, setIsEditing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();

    const fetchWeather = useCallback(async (lat, lon, city = null) => {
        try {
            setLoading(true);
            const url = city ? `${API_URL}/weather?city=${encodeURIComponent(city)}` : `${API_URL}/weather?lat=${lat}&lon=${lon}`;
            const response = await axios.get(url);
            if (response.data.success) {
                console.log('Weather fetched:', response.data);
                setWeather(response.data.data);
                setIsEditing(false);                setSearchQuery('');
            }
        } catch (err) {
            console.log('Mobile Weather Error:', err.response?.data || err.message);
            showToast("Failed to fetch weather data.", 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        fetchWeather(coords.lat, coords.lon);
    }, [coords, fetchWeather]);

    const handleCurrentLocation = useCallback(async () => {
        setIsEditing(false);
        if (Platform.OS === 'android') {
            try {
                const hasPermission = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
                if (hasPermission) {
                    setLoading(true);
                    Geolocation.getCurrentPosition(
                        (position) => {
                            setCoords({ lat: position.coords.latitude, lon: position.coords.longitude });
                            showToast("Updating Weather...", 'info');
                        },
                        () => setLoading(false),
                        { enableHighAccuracy: true, timeout: 60000, maximumAge: 10000 }
                    );
                } else {
                    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
                    if (granted === PermissionsAndroid.RESULTS.GRANTED) handleCurrentLocation();
                }
            } catch (err) { console.log(err); }
        }
    }, [showToast]);

    const handleSearch = () => {
        if (searchQuery.trim()) {
            fetchWeather(null, null, searchQuery.trim());
        }
    };

    const getWeatherTheme = (condition) => {
        const c = condition?.toLowerCase() || '';
        if (c.includes('rain')) return { icon: CloudRain, color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.15)', border: 'rgba(96, 165, 250, 0.3)' };
        if (c.includes('cloud')) return { icon: Cloud, color: '#CBD5E1', bg: 'rgba(203, 213, 225, 0.15)', border: 'rgba(203, 213, 225, 0.3)' };
        return { icon: Sun, color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.15)', border: 'rgba(251, 191, 36, 0.3)' };
    };

    const weatherTheme = getWeatherTheme(weather?.condition);
    const WeatherIcon = weatherTheme.icon;

    const renderTrendCurve = () => {
        const path = "M0,80 Q15,40 30,70 T60,60 T90,75 T120,40 T150,65";
        return (
            <View style={{ flex: 1, height: 40, marginHorizontal: 10 }}>
                <Svg viewBox="0 0 150 100" style={{ width: '100%', height: '100%' }} preserveAspectRatio="none">
                    <Defs>
                        <LinearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <Stop offset="0%" stopColor={weatherTheme.color} stopOpacity="0.4" />
                            <Stop offset="100%" stopColor={weatherTheme.color} stopOpacity="0" />
                        </LinearGradient>
                    </Defs>
                    <Path d={`${path} L150,100 L0,100 Z`} fill="url(#curveGradient)" />
                    <Path d={path} fill="none" stroke={weatherTheme.color} strokeWidth="2" strokeLinecap="round" />
                </Svg>
            </View>
        );
    };

    return (
        <View style={styles.card}>
            {isEditing ? (
                <View style={styles.searchContainer}>
                    <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.closeBtn}>
                        <X size={20} color="rgba(255,255,255,0.6)" />
                    </TouchableOpacity>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search City..."
                        placeholderTextColor="rgba(255,255,255,0.4)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearch}
                        autoFocus
                    />
                    <TouchableOpacity onPress={handleSearch} style={styles.searchBtn}>
                        <Search size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <View style={styles.topRow}>
                        {/* Left Column */}
                        <View style={styles.leftCol}>
                            <View style={styles.locationRow}>
                                <TouchableOpacity onPress={() => setIsEditing(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <Text style={styles.cityText} numberOfLines={1}>{weather?.city}</Text>
                                    <Edit2 size={10} color="rgba(255,255,255,0.6)" />
                                </TouchableOpacity>
                                <Text style={styles.todayText}>• Today</Text>
                            </View>
                            <View style={styles.tempRow}>
                                <Text style={styles.tempText}>{weather?.temp}°</Text>
                                <Text style={styles.celsiusText}>C</Text>
                            </View>
                            <Text style={styles.conditionText}>{weather?.condition?.toUpperCase()}</Text>
                        </View>

                        {/* Middle Column: Curve */}
                        {renderTrendCurve()}

                        {/* Right Column: Icon */}
                        <View style={[styles.iconBox, { backgroundColor: weatherTheme.bg, borderColor: weatherTheme.border }]}>
                            <WeatherIcon size={34} color={weatherTheme.color} />
                        </View>
                    </View>

                    {/* Bottom Row: Stats */}
                    <View style={styles.bottomRow}>
                        <View style={styles.stat}>
                            <Droplets size={14} color="rgba(255,255,255,0.4)" />
                            <Text style={styles.statText}>{weather?.humidity}%</Text>
                        </View>
                        <View style={styles.stat}>
                            <Wind size={14} color="rgba(255,255,255,0.4)" />
                            <Text style={styles.statText}>{weather?.windSpeed} <Text style={{fontSize: 9, opacity: 0.6}}>KM/H</Text></Text>
                        </View>
                        <TouchableOpacity onPress={handleCurrentLocation} style={styles.refreshBtn}>
                            <Locate size={14} color="rgba(255,255,255,0.6)" />
                        </TouchableOpacity>
                    </View>
                </>
            )}
            {loading && <ActivityIndicator size="small" color="#FFF" style={styles.loader} />}
        </View>
    );
});

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#064E3B',
        borderRadius: 32,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
        minHeight: 140,
        justifyContent: 'center'
    },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    leftCol: { minWidth: 90 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    cityText: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '700', maxWidth: 60 },
    todayText: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '700' },
    tempRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4 },
    tempText: { color: '#FFF', fontSize: 44, fontWeight: '900' },
    celsiusText: { color: 'rgba(255,255,255,0.4)', fontSize: 18, fontWeight: '700', marginLeft: 2 },
    conditionText: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginTop: 2 },
    iconBox: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        padding: 12,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    bottomRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 15, marginTop: 8 },
    stat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    statText: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '800' },
    refreshBtn: { marginLeft: 5 },
    searchContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    searchInput: { flex: 1, color: '#FFF', fontSize: 16, fontWeight: '600', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)' },
    searchBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12 },
    closeBtn: { padding: 4 },
    loader: { position: 'absolute', top: 10, right: 10 }
});

export default WeatherWidget;
