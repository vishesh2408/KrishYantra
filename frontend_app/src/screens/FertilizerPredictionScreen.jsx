import React, { useState, useContext, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, FlaskConical, CheckCircle, Download } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { usePdf } from '../context/PdfContext';
import { API_URL } from '../config';
import PlotDropdown from '../components/common/PlotDropdown';
import { usePlotContext } from '../context/PlotContext';

const FertilizerPredictionScreen = ({ navigation }) => {
    const { token } = useContext(AuthContext);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { translations } = useLanguage();
    const { downloadReport } = usePdf();
    const { plots, selectedPlotId } = usePlotContext();

    const t = translations || {};
    const tp = useMemo(() => translations?.precision || {}, [translations]);
    const [loading, setLoading] = useState(false);
    const [calcValues, setCalcValues] = useState({ 
        n: '', p: '', k: '', 
        temp: '', humidity: '', ph: '', rainfall: '', 
        crop: '' 
    });
    const [recommendation, setRecommendation] = useState(null);

    const handlePlotSelect = useCallback((plotId) => {
        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot && plot.fertilizer) {
                setCalcValues({
                    n: plot.fertilizer.nitrogen?.toString() || '',
                    p: plot.fertilizer.phosphorus?.toString() || '',
                    k: plot.fertilizer.potassium?.toString() || '',
                    ph: plot.fertilizer.phLevel?.toString() || '',
                    temp: plot.fertilizer.temperature?.toString() || '',
                    humidity: plot.fertilizer.humidity?.toString() || '',
                    rainfall: plot.fertilizer.moisture?.toString() || plot.fertilizer.rainfall?.toString() || '',
                    crop: plot.primaryCrop || ''
                });
            }
        }
    }, [plots]);

    const handleReset = useCallback(() => {
        setCalcValues({ 
            n: '', p: '', k: '', 
            temp: '', humidity: '', ph: '', rainfall: '', 
            crop: '' 
        });
        setRecommendation(null);
    }, []);

    const handleCalculateFertilizer = useCallback(async () => {
        if (!calcValues.n || !calcValues.p || !calcValues.k || !calcValues.temp || !calcValues.humidity || !calcValues.ph || !calcValues.rainfall || !calcValues.crop) {
            showToast(t.cropAdvisor?.validationError || "Please fill in all fields.", 'error');
            return;
        }

        setLoading(true);
        try {
            // Since we don't have weather data on this page directly (unless we fetch it), 
            // we can either fetch it or use defaults as the PrecisionFarming page did.
            // For a separate page, fetching current weather makes sense.
            
            const payload = {
                N: Number(calcValues.n),
                P: Number(calcValues.p),
                K: Number(calcValues.k),
                temperature: Number(calcValues.temp),
                humidity: Number(calcValues.humidity),
                ph: Number(calcValues.ph),
                rainfall: Number(calcValues.rainfall),
                label: calcValues.crop,
                plotId: selectedPlotId || undefined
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
                setRecommendation(data.data);
            } else {
                const errorMsg = data.error || tp.fertError || "Calculation failed.";
                if (errorMsg.includes('not supported')) {
                    showToast("Model is not trained for this crop", "error");
                } else {
                    showToast(errorMsg, 'error');
                }
            }
        } catch (error) {
            showToast(tp.networkError || "Network error.", 'error');
        } finally {
            setLoading(false);
        }
    }, [calcValues, selectedPlotId, token, showToast, tp, t.cropAdvisor?.validationError]);

    if (recommendation) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                    <TouchableOpacity 
                        onPress={() => handleReset()} 
                        style={[styles.backButton, { backgroundColor: colors.inputBg }]}
                    >
                        <ChevronLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {translations?.nav?.fertilizerPrediction?.split(' ')[0] || 'Fertilizer'}{' '}
                        <Text style={{ color: '#059669' }}>{translations?.nav?.fertilizerPrediction?.split(' ').slice(1).join(' ') || 'Prediction'}</Text>
                    </Text>
                </View>

                <View style={styles.resultContainer}>
                    <View style={[styles.iconCircle, { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }]}>
                        <CheckCircle size={64} color="#059669" />
                    </View>
                    
                    <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>{tp.recommendedFert || "Recommended Fertilizer"}</Text>
                    <Text style={[styles.resultValue, { color: colors.text }]}>{recommendation.fertilizer_name}</Text>
                    
                    <Text style={[styles.resultDesc, { color: colors.textSecondary }]}>
                        {recommendation.fertilizer_use || tp.reportAdvice?.replace('{result}', recommendation.fertilizer_name) || "Apply " + recommendation.fertilizer_name + " to resolve soil nutrient deficits."}
                    </Text>

                    <TouchableOpacity
                        style={[styles.button, { width: '100%', marginTop: 20 }]}
                        onPress={() => downloadReport({
                            result: recommendation.fertilizer_name,
                            advice: recommendation.fertilizer_use || tp.reportAdvice?.replace('{result}', recommendation.fertilizer_name) || "Apply " + recommendation.fertilizer_name + " to resolve soil nutrient deficits.",
                            inputs: {
                                "Target Crop": calcValues.crop,
                                [translations?.cropAdvisor?.nitrogen || "Nitrogen (N)"]: calcValues.n,
                                [translations?.cropAdvisor?.phosphorus || "Phosphorus (P)"]: calcValues.p,
                                [translations?.cropAdvisor?.potassium || "Potassium (K)"]: calcValues.k,
                                [translations?.cropAdvisor?.phLevel || "pH Level"]: calcValues.ph,
                                [translations?.cropAdvisor?.temp || "Temperature"]: calcValues.temp + "°C",
                                [translations?.cropAdvisor?.humidity || "Humidity"]: calcValues.humidity + "%"
                            }
                        }, 'fertilizer')}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Download size={20} color="#FFF" />
                            <Text style={styles.buttonText}>{translations?.cropAdvisor?.downloadReport || "Download Report"}</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    {translations?.nav?.fertilizerPrediction?.split(' ')[0] || 'Fertilizer'}{' '}
                    <Text style={{ color: '#059669' }}>{translations?.nav?.fertilizerPrediction?.split(' ').slice(1).join(' ') || 'Prediction'}</Text>
                </Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.iconBox, { backgroundColor: isDark ? '#2E1065' : '#F5F3FF' }]}>
                        <FlaskConical size={32} color="#8B5CF6" />
                    </View>
                    <Text style={[styles.heroTitle, { color: colors.text }]}>{tp.fertCalc || 'Fertilizer Calculator'}</Text>
                    <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>
                        {tp.desc || 'Optimize your soil health with AI-powered nutrient recommendations based on N-P-K levels.'}
                    </Text>
                </View>

                <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={{ marginBottom: 20 }}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropDetails?.farmPlot || "Farm Plot (Optional)"}</Text>
                        <PlotDropdown onSelect={handlePlotSelect} />
                    </View>

                    <View style={styles.inputsRow}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropAdvisor?.nitrogen || "Nitrogen (N)"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="mg/kg"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.n}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, n: v }))}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropAdvisor?.phosphorus || "Phosphorus (P)"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="mg/kg"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.p}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, p: v }))}
                            />
                        </View>
                    </View>

                    <View style={styles.inputsRow}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropAdvisor?.potassium || "Potassium (K)"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="mg/kg"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.k}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, k: v }))}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropAdvisor?.phLevel || "pH Level"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="0.0 - 14.0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.ph}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, ph: v }))}
                            />
                        </View>
                    </View>

                    <View style={styles.inputsRow}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropAdvisor?.temp || "Temp (°C)"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="°C"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.temp}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, temp: v }))}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.cropAdvisor?.humidity || "Humidity (%)"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="%"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.humidity}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, humidity: v }))}
                            />
                        </View>
                    </View>

                    <View style={styles.inputsRow}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{translations?.precision?.soilMoisture || "Soil Moisture (%)"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="mm"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                                value={calcValues.rainfall}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, rainfall: v }))}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>{t.yieldPredictor?.cropType || "Target Crop"}</Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                                placeholder="e.g. Rice"
                                placeholderTextColor={colors.textSecondary}
                                value={calcValues.crop}
                                onChangeText={v => setCalcValues(prev => ({ ...prev, crop: v }))}
                            />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.calcBtn} onPress={handleCalculateFertilizer} disabled={loading}>
                        {loading ? <ActivityIndicator color="#FFF" /> : (
                            <Text style={styles.calcBtnText}>{tp.fertBtn || "Get Recommendation"}</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={[styles.infoCard, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
                    <CheckCircle size={20} color={colors.primary} />
                    <Text style={[styles.infoText, { color: colors.text }]}>
                        {tp.tipText || "For best results, use values from a recent soil test laboratory report."}
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
    backButton: { padding: 8, marginRight: 12, borderRadius: 8 },
    headerTitle: { fontSize: 20, fontWeight: '900' },
    content: { padding: 20 },
    heroCard: { padding: 24, borderRadius: 28, borderWidth: 1, alignItems: 'center', marginBottom: 20 },
    iconBox: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    heroTitle: { fontSize: 22, fontWeight: '900', marginBottom: 8 },
    heroDesc: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
    formCard: { padding: 24, borderRadius: 28, borderWidth: 1, marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
    inputsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    inputGroup: { flex: 1 },
    input: { padding: 14, borderRadius: 14, borderWidth: 1, fontSize: 15, fontWeight: '600' },
    calcBtn: { backgroundColor: '#059669', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    calcBtnText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
    resultBox: { marginTop: 24, padding: 20, borderRadius: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, gap: 12 },
    resultLabel: { fontSize: 16, marginBottom: 8, fontWeight: '500', textTransform: 'uppercase' },
    resultText: { fontSize: 20, fontWeight: '900' },
    downloadBtn: { padding: 12, backgroundColor: '#059669', borderRadius: 12 },
    infoCard: { flexDirection: 'row', padding: 16, borderRadius: 16, borderWidth: 1, gap: 12, alignItems: 'center' },
    infoText: { flex: 1, fontSize: 12, fontWeight: '600' },

    // Result View Styles
    resultContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
    iconCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
    resultValue: { fontSize: 32, fontWeight: '900', marginBottom: 16, textAlign: 'center' },
    resultDesc: { textAlign: 'center', fontSize: 16, lineHeight: 24, marginBottom: 40 },
    button: { backgroundColor: '#059669', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, elevation: 4 },
    buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    secondaryButton: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#059669', marginBottom: 16, elevation: 0, shadowOpacity: 0, width: '100%' }
});

export default FertilizerPredictionScreen;
