import React, { useState, useContext, useCallback } from 'react';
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
    const { selectedPlotId } = usePlotContext();

    const t = translations || {};
    const tp = translations?.precision || {};
    const [loading, setLoading] = useState(false);
    const [calcValues, setCalcValues] = useState({ n: '', p: '', k: '' });
    const [recommendation, setRecommendation] = useState(null);

    const handleCalculateFertilizer = useCallback(async () => {
        if (!calcValues.n || !calcValues.p || !calcValues.k) {
            showToast(tp.validationError || "Please enter N, P, and K values.", 'error');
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
                temperature: 25, // Default for now, could fetch weather
                humidity: 50,    // Default for now
                ph: 6.5,
                rainfall: 0,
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
                setRecommendation(data.data.fertilizer_name);
            } else {
                showToast(tp.fertError || "Calculation failed.", 'error');
            }
        } catch (error) {
            showToast(tp.networkError || "Network error.", 'error');
        } finally {
            setLoading(false);
        }
    }, [calcValues, selectedPlotId, token, showToast, tp]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{translations?.nav?.fertilizerPrediction || 'Fertilizer Prediction'}</Text>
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
                        <PlotDropdown />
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

                    <View style={{ marginBottom: 24 }}>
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

                    <TouchableOpacity style={styles.calcBtn} onPress={handleCalculateFertilizer} disabled={loading}>
                        {loading ? <ActivityIndicator color="#FFF" /> : (
                            <Text style={styles.calcBtnText}>{tp.fertBtn || "Get Recommendation"}</Text>
                        )}
                    </TouchableOpacity>

                    {recommendation && (
                        <View style={[styles.resultBox, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5', borderColor: isDark ? '#059669' : '#D1FAE5' }]}>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.resultLabel, { color: isDark ? '#A7F3D0' : '#047857' }]}>{tp.recommendedFert || "Recommended Fertilizer"}</Text>
                                <Text style={[styles.resultText, { color: isDark ? '#D1FAE5' : '#064E3B' }]}>{recommendation}</Text>
                            </View>
                            <TouchableOpacity 
                                style={styles.downloadBtn}
                                onPress={() => downloadReport({
                                    result: recommendation,
                                    advice: tp.reportAdvice?.replace('{result}', recommendation) || "Apply " + recommendation + " to resolve soil nutrient deficits.",
                                    inputs: {
                                        [t.cropAdvisor?.nitrogen || "Nitrogen (N)"]: calcValues.n,
                                        [t.cropAdvisor?.phosphorus || "Phosphorus (P)"]: calcValues.p,
                                        [t.cropAdvisor?.potassium || "Potassium (K)"]: calcValues.k
                                    }
                                }, 'fertilizer')}
                            >
                                <Download size={20} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    )}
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
    resultLabel: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
    resultText: { fontSize: 20, fontWeight: '900' },
    downloadBtn: { padding: 12, backgroundColor: '#059669', borderRadius: 12 },
    infoCard: { flexDirection: 'row', padding: 16, borderRadius: 16, borderWidth: 1, gap: 12, alignItems: 'center' },
    infoText: { flex: 1, fontSize: 12, fontWeight: '600' }
});

export default FertilizerPredictionScreen;
