import React, { useState, useContext, useCallback, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Modal,
    FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePlotContext } from '../context/PlotContext';
import { useToast } from '../context/ToastContext';
import { usePdf } from '../context/PdfContext';
import { API_URL } from '../config';
import { Sprout, Thermometer, CloudRain, Droplets, CheckCircle, ChevronLeft, Download } from 'lucide-react-native';
import PlotDropdown from '../components/common/PlotDropdown';
import InputGroup from '../components/common/InputGroup';
import { useLanguage } from '../context/LanguageContext';

const CropAdvisorScreen = ({ navigation, route }) => {
    const isTab = route.name === 'CropAdvisorTab';
    
    // 1. Context & Theme Hooks (consistent order)
    const { token } = useContext(AuthContext);
    const { plots, selectedPlotId } = usePlotContext();
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { downloadReport } = usePdf();
    const { translations } = useLanguage();
    
    // 2. State Hooks
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        nitrogen: '',
        phosphorus: '',
        potassium: '',
        ph: '',
        temperature: '',
        humidity: '',
        rainfall: ''
    });

    const t = useMemo(() => translations?.cropAdvisor || {}, [translations]);

    const handlePlotSelect = useCallback((plotId) => {
        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot && plot.crop) {
                setFormData({
                    nitrogen: plot.crop.nitrogen?.toString() || '',
                    phosphorus: plot.crop.phosphorus?.toString() || '',
                    potassium: plot.crop.potassium?.toString() || '',
                    ph: plot.crop.ph?.toString() || '',
                    temperature: plot.crop.temperature?.toString() || '',
                    humidity: plot.crop.humidity?.toString() || '',
                    rainfall: plot.crop.rainfall?.toString() || ''
                });
            }
        }
    }, [plots]);

    const handleReset = useCallback(() => {
        setFormData({
            nitrogen: '',
            phosphorus: '',
            potassium: '',
            ph: '',
            temperature: '',
            humidity: '',
            rainfall: ''
        });
        setResult(null);
    }, []);

    const handleChange = useCallback((name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleSubmit = useCallback(async () => {
        // Validate
        if (Object.values(formData).some(val => val === '')) {
            showToast(t.validationError || "Please fill in all fields to get an accurate recommendation.", 'error');
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const response = await fetch(`${API_URL}/soil/recommend`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    // Ensure numbers are sent as numbers/strings properly
                    nitrogen: Number(formData.nitrogen),
                    phosphorus: Number(formData.phosphorus),
                    potassium: Number(formData.potassium),
                    ph: Number(formData.ph),
                    temperature: Number(formData.temperature),
                    humidity: Number(formData.humidity),
                    rainfall: Number(formData.rainfall),
                    plotId: selectedPlotId || undefined
                })
            });

            const data = await response.json();

            if (data.success) {
                setResult(data.recommendation);
            } else {
                showToast(data.error || "Failed to get recommendation", 'error');
            }
        } catch (error) {
            console.error("Prediction Error:", error);
            showToast(t.serverError || "Could not connect to the server.", 'error');
        } finally {
            setLoading(false);
        }
    }, [formData, token, t, selectedPlotId, showToast]);

    const handleBack = useCallback(() => {
        if (isTab) {
            navigation.navigate('HomeTab');
        } else {
            navigation.goBack();
        }
    }, [isTab, navigation]);

    if (result) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background : '#F0FDF4' }]}>
                <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                    <TouchableOpacity 
                        onPress={() => handleReset()} 
                        style={[styles.backButton, { backgroundColor: colors.inputBg }]}
                    >
                        <ChevronLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.title, { color: colors.text }]}>
                            {t.title?.split(' ')[0] || "Crop"}{' '}
                            <Text style={{ color: '#059669' }}>{t.title?.split(' ').slice(1).join(' ') || "Advisor"}</Text>
                        </Text>
                    </View>
                </View>

                <View style={styles.resultContainer}>
                    <View style={[styles.iconCircle, { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }]}>
                        <CheckCircle size={64} color="#059669" />
                    </View>
                    <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>{t.recommendedLabel || "Recommended Crop:"}</Text>
                    <Text style={[styles.resultValue, { color: colors.text }]}>{result}</Text>
                    <Text style={[styles.resultDesc, { color: colors.textSecondary }]}>
                        {t.resultDesc || "Based on your soil and environmental inputs, this crop offers the highest yield potential."}
                    </Text>

                    <TouchableOpacity
                        style={[styles.button, { width: '100%', marginTop: 20 }]}
                        onPress={() => downloadReport({
                            result: result,
                            advice: "Optimize your field for " + result + " based on current soil telemetry.",
                            inputs: {
                                [t.nitrogen || "Nitrogen (N)"]: formData.nitrogen,
                                [t.phosphorus || "Phosphorus (P)"]: formData.phosphorus,
                                [t.potassium || "Potassium (K)"]: formData.potassium,
                                [t.phLevel || "pH Level"]: formData.ph,
                                [t.temp || "Temperature"]: formData.temperature + "°C",
                                [t.humidity || "Humidity"]: formData.humidity + "%",
                                [t.rainfall || "Rainfall"]: formData.rainfall + "mm"
                            }
                        }, 'crop')}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Download size={20} color="#FFF" />
                            <Text style={styles.buttonText}>{t.downloadReport || "Download Report"}</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }


    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={handleBack} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.text }]}>
                        {t.title?.split(' ')[0] || "Crop"}{' '}
                        <Text style={{ color: '#059669' }}>{t.title?.split(' ').slice(1).join(' ') || "Advisor"}</Text>
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{t.subtitle || "AI-powered crop recommendations"}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t.enterData || "Enter Soil & Climate Data"}</Text>

                {/* Plot Selection */}
                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionHeader, { color: colors.text }]}>{t.farmPlot || "Farm Plot (Optional)"}</Text>
                    <PlotDropdown onSelect={handlePlotSelect} />
                </View>

                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionHeader, { color: colors.text }]}>{t.potassiumNP || "Potassium (K), Nitrogen (N), Phosphorus (P)"}</Text>
                    <View style={styles.row}>
                        <InputGroup label={t.nitrogen || "Nitrogen (N)"} value={formData.nitrogen} onChange={v => handleChange('nitrogen', v)} />
                        <InputGroup label={t.phosphorus || "Phosphorus (P)"} value={formData.phosphorus} onChange={v => handleChange('phosphorus', v)} />
                        <InputGroup label={t.potassium || "Potassium (K)"} value={formData.potassium} onChange={v => handleChange('potassium', v)} />
                    </View>
                </View>

                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionHeader, { color: colors.text }]}>{t.soilCondition || "Soil Condition"}</Text>
                    <View style={styles.row}>
                        <InputGroup label={t.phLevel || "pH Level"} value={formData.ph} onChange={v => handleChange('ph', v)} />
                    </View>
                </View>

                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionHeader, { color: colors.text }]}>{t.environment || "Environment"}</Text>
                    <View style={styles.row}>
                        <InputGroup label={t.temp || "Temp (°C)"} icon={<Thermometer size={16} color={colors.textSecondary} />} value={formData.temperature} onChange={v => handleChange('temperature', v)} />
                        <InputGroup label={t.humidity || "Humidity (%)"} icon={<Droplets size={16} color={colors.textSecondary} />} value={formData.humidity} onChange={v => handleChange('humidity', v)} />
                    </View>
                    <View style={[styles.row, { marginTop: 12 }]}>
                        <InputGroup label={t.rainfall || "Rainfall (mm)"} icon={<CloudRain size={16} color={colors.textSecondary} />} value={formData.rainfall} onChange={v => handleChange('rainfall', v)} style={{ flex: 0.5 }} />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>{t.getBtn || "Get Recommendation"}</Text>}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

// Styles below...
const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 10, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 8, borderRadius: 12 },
    title: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 12, fontWeight: '600', marginTop: 2 },
    scrollContent: { padding: 20, paddingBottom: 40 },
    subtitle: { fontSize: 16, color: '#64748B', marginBottom: 24 },
    section: { marginBottom: 24, padding: 16, borderRadius: 16, borderWidth: 1 },
    sectionHeader: { fontSize: 14, fontWeight: 'bold', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    row: { flexDirection: 'row', gap: 12 },
    inputGroup: { flex: 1 },
    label: { fontSize: 13, marginBottom: 6, fontWeight: '500' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1 },
    inputIcon: { paddingLeft: 12 },
    input: { flex: 1, padding: 12, fontSize: 16, fontWeight: 'bold' },
    button: { backgroundColor: '#059669', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, elevation: 4 },
    buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    disabledButton: { opacity: 0.7 },

    // Result Styles
    resultContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
    iconCircle: { width: 100, height: 100, backgroundColor: '#D1FAE5', borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
    resultLabel: { fontSize: 16, marginBottom: 8, fontWeight: '500', textTransform: 'uppercase' },
    resultValue: { fontSize: 40, fontWeight: '900', marginBottom: 16 },
    resultDesc: { textAlign: 'center', fontSize: 16, lineHeight: 24, marginBottom: 40 },
    secondaryButton: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#059669', marginBottom: 16, elevation: 0, shadowOpacity: 0, width: '100%' },

    // Dropdown Styles
    dropdownButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, borderWidth: 1, padding: 14 },
    dropdownText: { fontSize: 16, fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, paddingBottom: 16 },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    closeButton: { padding: 4 },
    closeButtonText: { color: '#EF4444', fontWeight: 'bold' },
    item: { paddingVertical: 14, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    itemText: { fontSize: 16, fontWeight: 'bold' },
    itemSubText: { fontSize: 12 },
    selectedItemText: { color: '#059669', fontWeight: 'bold' }
});

export default CropAdvisorScreen;
