import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, TouchableOpacity, PermissionsAndroid, Platform, TextInput } from 'react-native';
import { CloudRain, Sun, Cloud, Wind, Droplets, Locate, Search, X, Edit2 } from 'lucide-react-native';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { API_URL } from '../config';

const INITIAL_DELHI_WEATHER = {
    city: 'New Delhi',
    temp: 28,
    condition: 'Clear',
    humidity: 45,
    windSpeed: 10
};

const WeatherWidget = React.memo(() => {
    const [weather, setWeather] = useState(INITIAL_DELHI_WEATHER);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [coords, setCoords] = useState({ lat: 28.61, lon: 77.20 }); // Default Delhi
    const [isEditing, setIsEditing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();

    const fetchWeather = useCallback(async (lat, lon) => {
        try {
            const response = await axios.get(`${API_URL}/weather?lat=${lat}&lon=${lon}`);
            if (response.data.success) {
                setWeather(response.data.data);
                setError(null);
            }
        } catch (err) {
            console.log('Mobile Weather Error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchWeather(coords.lat, coords.lon);
    }, [coords, fetchWeather]);

    const handleCurrentLocation = useCallback(async () => {
        setIsEditing(false);
        if (Platform.OS === 'android') {
            try {
                // Check if PermissionsAndroid is available (Activity must be attached)
                const hasPermission = await PermissionsAndroid.check(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                );

                if (hasPermission) {
                    setLoading(true);
                    Geolocation.getCurrentPosition(
                        (position) => {
                            const { latitude, longitude } = position.coords;
                            setCoords({ lat: latitude, lon: longitude });
                            showToast("Updating Weather...", 'info');
                        },
                        (error) => {
                            console.log(error.code, error.message);
                            setLoading(false);
                            let msg = "Could not fetch location.";
                            if (error.code === 3) msg = "Location request timed out. Please try again.";
                            if (error.code === 2) msg = "Location provider unavailable. Enable GPS.";
                            if (error.code === 1) msg = "Location permission denied.";
                            showToast(msg, 'error');
                        },
                        { enableHighAccuracy: true, timeout: 60000, maximumAge: 10000, showLocationDialog: true, forceRequestLocation: true }
                    );
                } else {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                        {
                            title: "Location Permission",
                            message: "App needs access to your location to show local weather.",
                            buttonNeutral: "Ask Me Later",
                            buttonNegative: "Cancel",
                            buttonPositive: "OK"
                        }
                    );
                    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                        setLoading(true);
                        Geolocation.getCurrentPosition(
                            (position) => {
                                const { latitude, longitude } = position.coords;
                                setCoords({ lat: latitude, lon: longitude });
                                showToast("Updating Weather...", 'info');
                            },
                            (error) => {
                                setLoading(false);
                                showToast("Could not fetch location.", 'error');
                            },
                            { enableHighAccuracy: true, timeout: 60000, maximumAge: 10000, showLocationDialog: true, forceRequestLocation: true }
                        );
                    }
                }
            } catch (err) {
                // Activity not attached yet — silently ignore
                console.log('Location not available yet:', err.message);
            }
        }
    }, [showToast]);

    const getWeatherIcon = useCallback((condition) => {
        switch (condition?.toLowerCase()) {
            case 'rain': return <CloudRain size={40} color="#3B82F6" />;
            case 'clear': return <Sun size={40} color="#F59E0B" />;
            case 'clouds': return <Cloud size={40} color="#64748B" />;
            default: return <Sun size={40} color="#F59E0B" />;
        }
    }, []);



    return (
        <View style={[styles.card, { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.9)', borderColor: colors.border }]}>
            <View style={{ flex: 1, paddingRight: 8 }}>
                <View style={styles.locationRow}>
                    <TouchableOpacity onPress={() => setIsEditing(true)} style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                        <Text style={[styles.cityText, { color: colors.textSecondary }]} numberOfLines={1} ellipsizeMode="tail">{weather?.city}</Text>
                        <Edit2 size={14} color={colors.textSecondary} style={{ marginLeft: 6 }} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleCurrentLocation} style={[styles.locateBtn, { backgroundColor: isDark ? '#1E3A8A' : '#EFF6FF' }]}>
                        <Locate size={16} color="#3B82F6" />
                    </TouchableOpacity>
                </View>

                <View style={styles.tempRow}>
                    <Text style={[styles.tempText, { color: colors.text }]}>{weather?.temp}°</Text>
                    <Text style={[styles.celsiusText, { color: colors.textSecondary }]}>C</Text>
                </View>
                <Text style={[styles.conditionText, { color: colors.textSecondary }]}>{weather?.condition}</Text>
            </View>

            <View style={styles.rightSection}>
                {getWeatherIcon(weather?.condition)}
                <View style={styles.statsRow}>
                    <View style={styles.stat}>
                        <Droplets size={14} color="#94A3B8" />
                        <Text style={styles.statText}>{weather?.humidity}%</Text>
                    </View>
                    <View style={styles.stat}>
                        <Wind size={14} color="#94A3B8" />
                        <Text style={styles.statText}>{weather?.windSpeed} km/h</Text>
                    </View>
                </View>
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    card: {
        borderRadius: 24,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
    },
    center: { justifyContent: 'center', paddingVertical: 30 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    cityText: { fontSize: 16, fontWeight: 'bold', flexShrink: 1 },
    locateBtn: { padding: 4, borderRadius: 8, marginLeft: 4 },
    tempRow: { flexDirection: 'row', alignItems: 'flex-start' },
    tempText: { fontSize: 42, fontWeight: '900' },
    celsiusText: { fontSize: 18, marginTop: 6, fontWeight: 'bold' },
    conditionText: { fontSize: 14, fontWeight: '500' },
    rightSection: { alignItems: 'flex-end', gap: 12 },
    statsRow: { flexDirection: 'row', gap: 12 },
    stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statText: { fontSize: 12, fontWeight: 'bold' },
    errorText: { color: '#EF4444', fontWeight: 'bold' }
});

export default WeatherWidget;
