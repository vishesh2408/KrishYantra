import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Calendar, Leaf, Droplets, MapPin, Layers, AlertTriangle, Eye, EyeOff, Sprout, Wind, Thermometer, CloudRain, Download } from 'lucide-react-native';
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
    const { translations } = useLanguage();
    const [activeTab, setActiveTab] = useState('soil');
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState({ soil: [], yield: [], fertilizer: [], disease: [] });
    const { showToast } = useToast();
    const { downloadReport } = usePdf();

    const t = translations || {};

    const fetchHistory = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch all concurrently using allSettled to prevent one failure from breaking all
            const results = await Promise.allSettled([
                client.get('/soil'),
                client.get('/yield'),
                client.get('/ai/fertilizer-history'),
                client.get('/ai/disease-history')
            ]);

            const newData = { soil: [], yield: [], fertilizer: [], disease: [] };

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

            setData(newData);
        } catch (error) {
            console.error("History Fetch Error:", error);
            showToast("Failed to load history.", "error");
        } finally {
            setLoading(false);
        }
    }, []);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>{t.nav?.myActivity || 'Prediction History'}</Text>
                <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{t.dashboard?.cards?.activity?.desc || 'Track all your past AI analyses'}</Text>
            </View>
        </View>
    ), [colors, handleBack, t]);

    const renderTabs = useCallback(() => (
        <View style={styles.tabContainer}>
            {['soil', 'yield', 'fertilizer', 'disease'].map(tab => {
                const tabLabel = t.aiTools?.tabs?.[tab] || (tab.charAt(0).toUpperCase() + tab.slice(1));
                return (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, { backgroundColor: colors.inputBg }, activeTab === tab && { backgroundColor: '#059669' }]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, { color: colors.textSecondary }, activeTab === tab && styles.activeTabText]}>
                            {tabLabel}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    ), [colors, activeTab, t]);

    const renderCard = useCallback(({ item }) => (
        <HistoryCard item={item} type={activeTab} colors={colors} isDark={isDark} downloadReport={downloadReport} />
    ), [activeTab, colors, isDark, downloadReport]);

    const renderContent = useCallback(() => {
        const currentData = data[activeTab];

        if (loading) {
            return <SkeletonLoader count={4} />;
        }

        if (!currentData || currentData.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No records found.</Text>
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
    }, [activeTab, colors, data, loading, renderCard]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {renderHeader()}
            {renderTabs()}
            {renderContent()}
        </SafeAreaView>
    );
};

const HistoryCard = React.memo(({ item, type, colors, isDark, downloadReport }) => {
    switch (type) {
        case 'soil': return <SoilCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} />;
        case 'yield': return <YieldCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} />;
        case 'fertilizer': return <FertilizerCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} />;
        case 'disease': return <DiseaseCard item={item} colors={colors} isDark={isDark} downloadReport={downloadReport} />;
        default: return null;
    }
});

// --- Sub-components (Cards) ---

const SoilCard = React.memo(({ item, colors, isDark, downloadReport }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Sprout size={18} color="#059669" />
                <Text style={[styles.cardTitle, { color: isDark ? '#34D399' : '#047857' }]}>Crop Recommendation</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={[styles.resultMain, { color: colors.text }]}>{item.cropRecommended}</Text>
            <View style={styles.grid}>
                <GridItem label="N" value={item.nitrogen} colors={colors} />
                <GridItem label="P" value={item.phosphorus} colors={colors} />
                <GridItem label="K" value={item.potassium} colors={colors} />
                <GridItem label="pH" value={item.ph} colors={colors} />
                <GridItem label="Temp" value={`${item.temperature}°C`} colors={colors} />
                <GridItem label="Hum" value={`${item.humidity}%`} colors={colors} />
                <GridItem label="Rain" value={`${item.rainfall}mm`} colors={colors} />
            </View>
            <TouchableOpacity 
                style={[styles.miniBtn, { backgroundColor: '#059669' }]}
                onPress={() => downloadReport({
                    result: item.cropRecommended,
                    advice: "Optimize your field for " + item.cropRecommended + " based on current soil telemetry.",
                    inputs: {
                        "Nitrogen (N)": item.nitrogen,
                        "Phosphorus (P)": item.phosphorus,
                        "Potassium (K)": item.potassium,
                        "pH Level": item.ph,
                        "Temperature": item.temperature + "°C",
                        "Humidity": item.humidity + "%",
                        "Rainfall": item.rainfall + "mm"
                    }
                }, 'crop')}
            >
                <Download size={14} color="#FFF" />
                <Text style={[styles.miniBtnText, { color: '#FFF' }]}>Download Report</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const YieldCard = React.memo(({ item, colors, isDark, downloadReport }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#1E3A8A' : '#EFF6FF' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Leaf size={18} color={isDark ? '#60A5FA' : '#2563EB'} />
                <Text style={[styles.cardTitle, { color: isDark ? '#93C5FD' : '#1D4ED8' }]}>Yield Prediction</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={[styles.resultMain, { color: colors.text }]}>{item.predictedYield?.toFixed(2)} Tons</Text>
            <View style={styles.grid}>
                <GridItem label="State" value={item.state} fullWidth colors={colors} />
                <GridItem label="District" value={item.district} fullWidth colors={colors} />
                <GridItem label="Crop" value={item.crop} colors={colors} />
                <GridItem label="Season" value={item.season} colors={colors} />
                <GridItem label="Year" value={item.year} colors={colors} />
                <GridItem label="Area" value={`${item.area} Ha`} colors={colors} />
            </View>
            <TouchableOpacity 
                style={[styles.miniBtn, { backgroundColor: '#059669' }]}
                onPress={() => downloadReport({
                    result: item.predictedYield?.toFixed(2) + " Tons",
                    advice: "Harvest potential for " + item.crop + " in " + item.season + " season.",
                    inputs: {
                        "State": item.state,
                        "District": item.district,
                        "Crop": item.crop,
                        "Season": item.season,
                        "Year": item.year,
                        "Area (Ha)": item.area
                    }
                }, 'yield')}
            >
                <Download size={14} color="#FFF" />
                <Text style={[styles.miniBtnText, { color: '#FFF' }]}>Download Report</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const FertilizerCard = React.memo(({ item, colors, isDark, downloadReport }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: isDark ? '#0C4A6E' : '#F0F9FF' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Layers size={18} color={isDark ? '#38BDF8' : '#0284C7'} />
                <Text style={[styles.cardTitle, { color: isDark ? '#7DD3FC' : '#0369A1' }]}>Fertilizer Rec.</Text>
            </View>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        <View style={styles.cardBody}>
            <Text style={[styles.resultMain, { color: colors.text, fontSize: 16 }]}>{item.fertilizerRecommended}</Text>
            <View style={styles.grid}>
                <GridItem label="N" value={item.nitrogen} colors={colors} />
                <GridItem label="P" value={item.phosphorus} colors={colors} />
                <GridItem label="K" value={item.potassium} colors={colors} />
                <GridItem label="Soil" value={item.soilType} colors={colors} />
                <GridItem label="Crop" value={item.cropType} colors={colors} />
                <GridItem label="Moist" value={`${item.moisture}%`} colors={colors} />
            </View>
            <TouchableOpacity 
                style={[styles.miniBtn, { backgroundColor: '#059669' }]}
                onPress={() => downloadReport({
                    result: item.fertilizerRecommended,
                    advice: "Apply " + item.fertilizerRecommended + " to resolve current soil nutrient deficits.",
                    inputs: {
                        "Nitrogen (N)": item.nitrogen,
                        "Phosphorus (P)": item.phosphorus,
                        "Potassium (K)": item.potassium,
                        "Soil Type": item.soilType,
                        "Crop Type": item.cropType,
                        "Moisture": item.moisture + "%"
                    }
                }, 'fertilizer')}
            >
                <Download size={14} color="#FFF" />
                <Text style={[styles.miniBtnText, { color: '#FFF' }]}>Download Report</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const DiseaseCard = React.memo(({ item, colors, isDark, downloadReport }) => {
    const [showImage, setShowImage] = useState(false);
    const baseUrl = API_URL.replace(/\/api\/?$/, '').replace(/\/api\/.+$/, '');
    const imageUrl = item.imagePath ? `${baseUrl}/${item.imagePath.replace(/\\/g, '/')}` : null;

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.cardHeader, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={18} color={isDark ? '#F87171' : '#DC2626'} />
                    <Text style={[styles.cardTitle, { color: isDark ? '#FECACA' : '#B91C1C' }]}>Disease Detection</Text>
                </View>
                <Text style={[styles.date, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            <View style={styles.cardBody}>
                <Text style={[styles.resultMain, { color: isDark ? '#F87171' : '#DC2626' }]}>{item.diseaseName}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                    <Text style={{ fontSize: 12, color: colors.textSecondary }}>Confidence: <Text style={{ fontWeight: 'bold' }}>{(item.confidence * 100).toFixed(1)}%</Text></Text>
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
                            <Text style={[styles.toggleText, { color: colors.textSecondary }]}>{showImage ? 'Hide Image' : 'Show Image'}</Text>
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
                        const baseUrl = API_URL.replace(/\/api\/?$/, '').replace(/\/api\/.+$/, '');
                        const fullImageUrl = item.imagePath ? `${baseUrl}/${item.imagePath.replace(/\\/g, '/')}` : null;
                        
                        downloadReport({
                            result: item.diseaseName,
                            confidence: item.confidence,
                            advice: item.description,
                            inputs: {
                                "Record Date": new Date(item.createdAt).toLocaleDateString(),
                                "AI Node": "Mobile Diagnostic",
                                "Diagnostic Code": "KY-PATH-X"
                            }
                        }, 'disease', fullImageUrl);
                    }}
                >
                    <Download size={14} color={isDark ? '#F87171' : '#DC2626'} />
                    <Text style={[styles.miniBtnText, { color: isDark ? '#F87171' : '#DC2626' }]}>Download Report</Text>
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

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 8, borderRadius: 12 },
    headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 12, fontWeight: '600', marginTop: 2 },
    tabContainer: { flexDirection: 'row', padding: 16, gap: 12 },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
    activeTab: { backgroundColor: '#059669' },
    tabText: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
    activeTabText: { color: '#FFF' },
    listContent: { padding: 16, paddingBottom: 40 },
    emptyState: { alignItems: 'center', marginTop: 60 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    card: { borderRadius: 24, marginBottom: 20, overflow: 'hidden', borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
    cardTitle: { fontSize: 15, fontWeight: '900' },
    date: { fontSize: 12, fontWeight: '700' },
    cardBody: { padding: 20 },
    resultMain: { fontSize: 22, fontWeight: '900', marginBottom: 16, letterSpacing: -0.5 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, columnGap: 10 },
    gridItem: { padding: 12, borderRadius: 16, minWidth: '30%', flex: 1 },
    gridLabel: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
    gridValue: { fontSize: 14, fontWeight: '700' },
    descBox: { padding: 14, borderRadius: 16, marginBottom: 16 },
    descText: { fontSize: 13, fontWeight: '600', lineHeight: 20 },
    toggleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, alignSelf: 'flex-start' },
    toggleText: { fontSize: 13, fontWeight: '700' },
    diseaseImage: { width: '100%', height: 220, marginTop: 16, borderRadius: 16, backgroundColor: '#000' },
    miniBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, alignSelf: 'flex-start', marginTop: 12 },
    miniBtnText: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase' }
});

export default HistoryScreen;
