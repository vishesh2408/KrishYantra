import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Calendar, Leaf, Droplets, MapPin, Layers, AlertTriangle, Eye, EyeOff, Sprout, Wind, Thermometer, CloudRain, Download, MessageCircle, CheckCircle } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';
import { API_URL } from '../config';
import client from '../services/apiClient';
import SkeletonLoader from '../components/SkeletonLoader';
import { useTheme } from '../context/ThemeContext';
import { usePdf } from '../context/PdfContext';
import { useLanguage } from '../context/LanguageContext';


const HistoryScreen = ({ navigation }) => {
    const { token } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const { translations, language } = useLanguage();
    const [activeTab, setActiveTab] = useState('soil');
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState({ soil: [], yield: [], fertilizer: [], disease: [], expert: [] });
    const { showToast } = useToast();
    const { downloadReport } = usePdf();
    const historyT = useMemo(() => translations?.history || {}, [translations]);
    const commonT = useMemo(() => translations?.common || {}, [translations]);

    const fetchHistory = useCallback(async () => {
        setLoading(true);
        try {
            const results = await Promise.allSettled([
                client.get('/soil'),
                client.get('/yield'),
                client.get('/ai/fertilizer-history'),
                client.get('/ai/disease-history'),
                client.get('/queries/my')
            ]);

            const newData = { soil: [], yield: [], fertilizer: [], disease: [], expert: [] };

            // Process Soil Data
            if (results[0].status === 'fulfilled' && results[0].value.data.success) {
                newData.soil = results[0].value.data.data || [];
            } else {
                console.warn("Soil History Failed:", results[0].reason);
            }

            // Process Yield Data
            if (results[1].status === 'fulfilled' && results[1].value.data.success) {
                newData.yield = results[1].value.data.data || [];
            } else {
                console.warn("Yield History Failed:", results[1].reason);
            }

            // Process Fertilizer Data
            if (results[2].status === 'fulfilled' && results[2].value.data.success) {
                newData.fertilizer = results[2].value.data.data || [];
            } else {
                console.warn("Fertilizer History Failed:", results[2].reason);
            }

            // Process Disease Data
            if (results[3].status === 'fulfilled' && results[3].value.data.success) {
                newData.disease = results[3].value.data.data || [];
            } else {
                console.warn("Disease History Failed:", results[3].reason);
            }

            // Process Expert Data
            if (results[4].status === 'fulfilled' && results[4].value.data.success) {
                newData.expert = results[4].value.data.data || [];
            } else {
                console.warn("Expert History Failed:", results[4].reason);
            }

            setData(newData);
        } catch (error) {
            console.error("History Fetch Error:", error);
            showToast(commonT.error || "Failed to load history.", "error");
        } finally {
            setLoading(false);
        }
    }, [commonT.error, showToast]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const handleBack = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate('MainTabs', { screen: 'HomeTab' });
        }
    }, [navigation]);

    const renderHeader = useCallback(() => (
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={handleBack} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    {historyT.title?.split(' ')[0] || 'Prediction'}{' '}
                    <Text style={{ color: '#059669' }}>{historyT.title?.split(' ').slice(1).join(' ') || 'History'}</Text>
                </Text>
                <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{historyT.subtitle || 'Track all your past AI analyses'}</Text>
            </View>
        </View>
    ), [colors, handleBack, historyT]);

    const renderTabs = useCallback(() => (
        <View style={styles.tabContainer}>
            {['soil', 'yield', 'fertilizer', 'disease', 'expert'].map(tab => {
                const tabLabel = historyT.tabs?.[tab] || (tab === 'expert' ? 'Agronomist' : tab.charAt(0).toUpperCase() + tab.slice(1));
                return (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, { backgroundColor: '#D1FAE5' }, activeTab === tab && { backgroundColor: '#059669' }]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text
                            style={[styles.tabText, { color: colors.textSecondary }, activeTab === tab && styles.activeTabText]}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                        >
                            {tabLabel}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    ), [colors, activeTab, historyT]);

    const renderCard = useCallback(({ item }) => (
        <HistoryCard item={item} type={activeTab} colors={colors} isDark={isDark} downloadReport={downloadReport} historyT={historyT} language={language} />
    ), [activeTab, colors, isDark, downloadReport, historyT, language]);

    const renderContent = useCallback(() => {
        const currentData = data[activeTab];

        if (loading) {
            return <SkeletonLoader count={4} />;
        }

        if (!currentData || currentData.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{historyT.noRecords || "No records found."}</Text>
                </View>
            );
        }

        return (
            <FlatList
                data={currentData}
                keyExtractor={(item) => item._id || Math.random().toString()}
                renderItem={renderCard}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        );
    }, [activeTab, colors, data, loading, renderCard, historyT.noRecords]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {renderHeader()}
            {renderTabs()}
            {renderContent()}
        </SafeAreaView>
    );
};

const HistoryCard = React.memo(({ item, type, colors, isDark, downloadReport, historyT, language }) => {
    switch (type) {
        case 'soil': return <SoilCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} historyT={historyT} language={language} />;
        case 'yield': return <YieldCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} historyT={historyT} language={language} />;
        case 'fertilizer': return <FertilizerCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} historyT={historyT} language={language} />;
        case 'disease': return <DiseaseCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} historyT={historyT} language={language} />;
        case 'expert': return <ExpertCard item={item} colors={colors} isDark={isDark} historyT={historyT} />;
        default: return null;
    }
});

// --- Sub-components (Cards) ---

const SoilCard = React.memo(({ item, colors, isDark, downloadReport, historyT, language }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Sprout size={18} color="#059669" />
                <Text style={[styles.cardTitle, { color: isDark ? '#34D399' : '#047857' }]}>{historyT.cards?.soil || "Crop Recommendation"}</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString('en-GB')} · {new Date(item.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={[styles.resultMain, { color: colors.text }]}>{item.cropRecommended}</Text>
            <View style={styles.grid}>
                <GridItem label={historyT.labels?.n || "N"} value={item.nitrogen} colors={colors} />
                <GridItem label={historyT.labels?.p || "P"} value={item.phosphorus} colors={colors} />
                <GridItem label={historyT.labels?.k || "K"} value={item.potassium} colors={colors} />
                <GridItem label={historyT.labels?.ph || "pH"} value={item.ph} colors={colors} />
                <GridItem label={historyT.labels?.temp || "Temp"} value={`${item.temperature}°C`} colors={colors} />
                <GridItem label={historyT.labels?.hum || "Hum"} value={`${item.humidity}%`} colors={colors} />
                <GridItem label={historyT.labels?.rain || "Rain"} value={`${item.rainfall}mm`} colors={colors} />
            </View>
            <TouchableOpacity
                style={[styles.miniBtn, { backgroundColor: '#059669' }]}
                onPress={() => downloadReport({
                    predictionDate: item.createdAt,
                    result: item.cropRecommended,
                    advice: (historyT.advice?.soil || "Optimize your field for {crop} based on current soil telemetry.").replace('{crop}', item.cropRecommended),
                    inputs: {
                        [historyT.labels?.n || "Nitrogen (N)"]: item.nitrogen,
                        [historyT.labels?.p || "Phosphorus (P)"]: item.phosphorus,
                        [historyT.labels?.k || "Potassium (K)"]: item.potassium,
                        [historyT.labels?.ph || "pH Level"]: item.ph,
                        [historyT.labels?.temp || "Temperature"]: item.temperature + "°C",
                        [historyT.labels?.hum || "Humidity"]: item.humidity + "%",
                        [historyT.labels?.rain || "Rainfall"]: item.rainfall + "mm"
                    }
                }, 'crop')}
            >
                <Download size={14} color="#FFF" />
                <Text style={[styles.miniBtnText, { color: '#FFF' }]}>{historyT.actions?.downloadReport || "Download Report"}</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const YieldCard = React.memo(({ item, colors, isDark, downloadReport, historyT, language }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#1E3A8A' : '#EFF6FF' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Leaf size={18} color={isDark ? '#60A5FA' : '#2563EB'} />
                <Text style={[styles.cardTitle, { color: isDark ? '#93C5FD' : '#1D4ED8' }]}>{historyT.cards?.yield || "Yield Prediction"}</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString('en-GB')} · {new Date(item.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={[styles.resultMain, { color: colors.text }]}>{item.predictedYield?.toFixed(2)} {historyT.labels?.tons || "Tons"}</Text>
            <View style={styles.grid}>
                <GridItem label={historyT.labels?.state || "State"} value={item.state} fullWidth colors={colors} />
                <GridItem label={historyT.labels?.district || "District"} value={item.district} fullWidth colors={colors} />
                <GridItem label={historyT.labels?.crop || "Crop"} value={item.crop} colors={colors} />
                <GridItem label={historyT.labels?.season || "Season"} value={item.season} colors={colors} />
                <GridItem label={historyT.labels?.year || "Year"} value={item.year} colors={colors} />
                <GridItem label={historyT.labels?.area || "Area"} value={`${item.area} Ha`} colors={colors} />
            </View>
            <TouchableOpacity
                style={[styles.miniBtn, { backgroundColor: '#059669' }]}
                onPress={() => downloadReport({
                    predictionDate: item.createdAt,
                    result: item.predictedYield?.toFixed(2) + (historyT.labels?.tons || " Tons"),
                    advice: (historyT.advice?.yield || "Harvest potential for {crop} in {season} season.").replace('{crop}', item.crop).replace('{season}', item.season),
                    inputs: {
                        [historyT.labels?.state || "State"]: item.state,
                        [historyT.labels?.district || "District"]: item.district,
                        [historyT.labels?.crop || "Crop"]: item.crop,
                        [historyT.labels?.season || "Season"]: item.season,
                        [historyT.labels?.year || "Year"]: item.year,
                        [historyT.labels?.area || "Area (Ha)"]: item.area
                    }
                }, 'yield')}
            >
                <Download size={14} color="#FFF" />
                <Text style={[styles.miniBtnText, { color: '#FFF' }]}>{historyT.actions?.downloadReport || "Download Report"}</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const FertilizerCard = React.memo(({ item, colors, isDark, downloadReport, historyT, language }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#0C4A6E' : '#F0F9FF' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Layers size={18} color={isDark ? '#38BDF8' : '#0284C7'} />
                <Text style={[styles.cardTitle, { color: isDark ? '#7DD3FC' : '#0369A1' }]}>{historyT.cards?.fertilizer || "Fertilizer Rec."}</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString('en-GB')} · {new Date(item.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={[styles.resultMain, { color: colors.text, fontSize: 16 }]}>{item.fertilizerRecommended}</Text>
            <View style={styles.grid}>
                <GridItem label={historyT.labels?.n || "N"} value={item.nitrogen} colors={colors} />
                <GridItem label={historyT.labels?.p || "P"} value={item.phosphorus} colors={colors} />
                <GridItem label={historyT.labels?.k || "K"} value={item.potassium} colors={colors} />
                <GridItem label={historyT.labels?.soil || "Soil"} value={item.soilType} colors={colors} />
                <GridItem label={historyT.labels?.crop || "Crop"} value={item.cropType} colors={colors} />
                <GridItem label={historyT.labels?.moist || "Moist"} value={`${item.moisture}%`} colors={colors} />
            </View>
            <TouchableOpacity
                style={[styles.miniBtn, { backgroundColor: '#059669' }]}
                onPress={() => downloadReport({
                    predictionDate: item.createdAt,
                    result: item.fertilizerRecommended,
                    advice: (historyT.advice?.fertilizer || "Apply {result} to resolve current soil nutrient deficits.").replace('{result}', item.fertilizerRecommended),
                    inputs: {
                        [historyT.labels?.n || "Nitrogen (N)"]: item.nitrogen,
                        [historyT.labels?.p || "Phosphorus (P)"]: item.phosphorus,
                        [historyT.labels?.k || "Potassium (K)"]: item.potassium,
                        [historyT.labels?.soil || "Soil Type"]: item.soilType,
                        [historyT.labels?.crop || "Crop Type"]: item.cropType,
                        [historyT.labels?.moist || "Moisture"]: item.moisture + "%"
                    }
                }, 'fertilizer')}
            >
                <Download size={14} color="#FFF" />
                <Text style={[styles.miniBtnText, { color: '#FFF' }]}>{historyT.actions?.downloadReport || "Download Report"}</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const DiseaseCard = React.memo(({ item, colors, isDark, downloadReport, historyT, language }) => {
    const [showImage, setShowImage] = useState(false);
    const baseUrl = API_URL.replace(/\/api\/?$/, '').replace(/\/api\/.+$/, '');
    const imageUrl = item.imagePath ? `${baseUrl}/${item.imagePath.replace(/\\/g, '/')}` : null;

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.cardHeader, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={18} color={isDark ? '#F87171' : '#DC2626'} />
                    <Text style={[styles.cardTitle, { color: isDark ? '#FECACA' : '#B91C1C' }]}>{historyT.cards?.disease || "Disease Detection"}</Text>
                </View>
                <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString('en-GB')} · {new Date(item.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            <View style={styles.cardBody}>
                <Text style={[styles.resultMain, { color: isDark ? '#F87171' : '#DC2626' }]}>{item.diseaseName}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                    <Text style={{ fontSize: 12, color: colors.textSecondary }}>{historyT.labels?.confidence || "Confidence"}: <Text style={{ fontWeight: 'bold' }}>{(item.confidence * 100).toFixed(1)}%</Text></Text>
                </View>

                {item.description && (
                    <View style={[styles.descBox, { backgroundColor: isDark ? '#422006' : '#FFF7ED' }]}>
                        <Text style={[styles.descText, { color: isDark ? '#FBBF24' : '#9A3412' }]}>{item.description}</Text>
                    </View>
                )}

                {imageUrl && (
                    <View style={{ marginTop: 12 }}>
                        <TouchableOpacity
                            onPress={() => setShowImage(!showImage)}
                            style={[styles.toggleBtn, { backgroundColor: colors.inputBg }]}
                        >
                            {showImage ? <EyeOff size={14} color={colors.textSecondary} /> : <Eye size={14} color={colors.textSecondary} />}
                            <Text style={[styles.toggleText, { color: colors.textSecondary }]}>{showImage ? (historyT.actions?.hideImage || 'Hide Image') : (historyT.actions?.showImage || 'Show Image')}</Text>
                        </TouchableOpacity>

                        {showImage && (
                            <Image
                                source={{ uri: imageUrl }}
                                style={styles.diseaseImage}
                                resizeMode="contain"
                                onError={(e) => console.log("Image Load Error", e.nativeEvent.error)}
                            />
                        )}
                    </View>
                )}
                <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2', marginTop: 16 }]}
                    onPress={() => {
                        const fullImageUrl = item.imagePath ? `${baseUrl}/${item.imagePath.replace(/\\/g, '/')}` : null;

                        downloadReport({
                            predictionDate: item.createdAt,
                            result: item.diseaseName,
                            confidence: item.confidence,
                            advice: item.description,
                            inputs: {
                                [historyT.labels?.date || "Record Date"]: new Date(item.createdAt).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US'),
                                "AI Node": "Mobile Diagnostic",
                                "Diagnostic Code": "KY-PATH-X"
                            }
                        }, 'disease', fullImageUrl);
                    }}
                >
                    <Download size={14} color={isDark ? '#F87171' : '#DC2626'} />
                    <Text style={[styles.miniBtnText, { color: isDark ? '#F87171' : '#DC2626' }]}>{historyT.actions?.downloadReport || "Download Report"}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
});

const GridItem = React.memo(({ label, value, fullWidth, colors }) => (
    <View style={[styles.gridItem, { backgroundColor: colors.inputBg }, fullWidth && { width: '100%' }]}>
        <Text style={[styles.gridLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.gridValue, { color: colors.text }]}>{value}</Text>
    </View>
));

const ExpertCard = React.memo(({ item, colors, isDark, historyT }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <MessageCircle size={18} color="#059669" />
                <Text style={[styles.cardTitle, { color: colors.text }]}>{historyT.expert?.title || "Agronomist Response"}</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString('en-GB')} · {new Date(item.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 8, fontStyle: 'italic' }}>{historyT.expert?.question || "Your Question:"}</Text>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 16 }}>"{item.question}"</Text>
            <View style={{ backgroundColor: isDark ? '#064E3B' : '#ECFDF5', padding: 16, borderRadius: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <CheckCircle size={16} color="#10B981" />
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#10B981', textTransform: 'uppercase' }}>{historyT.expert?.reply || "Expert Reply"}</Text>
                </View>
                {item.answer ? (
                    <Text style={{ fontSize: 14, color: isDark ? '#FFF' : '#047857', fontWeight: '600', lineHeight: 22 }}>{item.answer}</Text>
                ) : (
                    <Text style={{ fontSize: 14, color: '#059669', fontStyle: 'italic' }}>{historyT.expert?.pending || "Pending Expert Review..."}</Text>
                )}
            </View>
        </View>
    </View>
));

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 4, borderRadius: 12 },
    headerTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
    tabContainer: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 4 },
    tab: { flex: 1, paddingVertical: 5, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
    activeTab: { backgroundColor: '#059669' },
    tabText: { fontSize: 14, fontWeight: '800', letterSpacing: -0.2 },
    activeTabText: { color: '#FFF' },
    listContent: { padding: 16, paddingBottom: 40 },
    emptyState: { alignItems: 'center', marginTop: 60 },
    emptyText: { fontSize: 13, fontWeight: '600' },
    card: { borderRadius: 24, marginBottom: 20, overflow: 'hidden', borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 6 },
    cardTitle: { fontSize: 9, fontWeight: '900' },
    date: { fontSize: 10, fontWeight: '700' },
    cardBody: { padding: 12 },
    resultMain: { fontSize: 18, fontWeight: '900', marginBottom: 16, letterSpacing: -0.5 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6, columnGap: 6 },
    gridItem: { padding: 12, borderRadius: 16, minWidth: '30%', flex: 1 },
    gridLabel: { fontSize: 8, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
    gridValue: { fontSize: 12, fontWeight: '700' },
    descBox: { padding: 14, borderRadius: 16, marginBottom: 16 },
    descText: { fontSize: 11, fontWeight: '600', lineHeight: 18 },
    toggleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, alignSelf: 'flex-start' },
    toggleText: { fontSize: 10, fontWeight: '700' },
    diseaseImage: { width: '100%', height: 220, marginTop: 16, borderRadius: 16, backgroundColor: '#000' },
    miniBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 10, alignSelf: 'flex-start', marginTop: 12 },
    miniBtnText: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
});

export default HistoryScreen;
