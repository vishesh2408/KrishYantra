import React, { useState, useCallback, useContext, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert, Platform, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, Upload, X, AlertTriangle, CheckCircle, ChevronLeft, Scan, Info, MapPin, ChevronDown, Download } from 'lucide-react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AuthContext from '../features/auth/context/AuthContext';
import plotService from '../services/plotService';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { API_URL } from '../config';
import { usePdf } from '../context/PdfContext';

import { useLanguage } from '../context/LanguageContext';

// Top-level variable to persist image data even if the component unmounts during picking
let persistentImageBackup = { uri: null, type: null, name: null };

const DiseaseDetectionScreen = ({ navigation }) => {
    const { token } = useContext(AuthContext);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { downloadReport } = usePdf();
    const { translations } = useLanguage();
    const t = useMemo(() => translations?.diseaseDetection || {}, [translations]);
    const tCommon = useMemo(() => translations?.common || {}, [translations]);

    const [imageData, setImageData] = useState(persistentImageBackup);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [plots, setPlots] = useState([]);
    const [selectedPlot, setSelectedPlot] = useState('');

    useEffect(() => {
        // Restore if backup exists and state is empty (handles emulator re-mounts)
        if (persistentImageBackup.uri && !imageData.uri) {
            setImageData(persistentImageBackup);
        }

        const fetchPlots = async () => {
            try {
                const res = await plotService.getPlots();
                if (res.data?.success) {
                    setPlots(res.data.data);
                }
            } catch (err) {
                console.error("Plots fetch error:", err);
            }
        };
        fetchPlots();
        
        return () => console.log("DiseaseDetectionScreen Unmounted");
    }, [imageData.uri]);

    const handlePlotSelect = (plotId) => {
        setSelectedPlot(plotId);
        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot && plot.disease?.image) {
                const newData = {
                    uri: plot.disease.image,
                    type: 'image/jpeg',
                    name: `saved_plot_${plotId}.jpg`
                };
                setImageData(newData);
                persistentImageBackup = newData;
                setResult(null);
            }
        }
    };

    const handleReset = useCallback(() => {
        console.log("handleReset TRIGGERED - clearing image data and backup");
        persistentImageBackup = { uri: null, type: null, name: null };
        setImageData(persistentImageBackup);
        setResult(null);
    }, []);

    const handlePickImage = useCallback(async (useCamera) => {
        const options = {
            mediaType: 'photo',
            quality: 0.8,
            maxWidth: 1024,
            maxHeight: 1024,
            includeBase64: false,
        };

        const callback = (res) => {
            if (res.didCancel) {
                console.log("Picker Cancelled");
                return;
            }
            if (res.error) {
                console.error("Picker Error:", res.error);
                showToast("ImagePicker Error: " + res.error, 'error');
                return;
            }
            if (res.assets && res.assets.length > 0) {
                const asset = res.assets[0];
                console.log("Picker Success. URI:", asset.uri);
                setImageData(prev => {
                    const newData = {
                        uri: asset.uri,
                        type: asset.type,
                        name: asset.fileName || `disease_${Date.now()}.jpg`
                    };
                    console.log("Updating ImageData and Backup: from", prev.uri, "to", asset.uri);
                    persistentImageBackup = newData;
                    return newData;
                });
                setResult(null);
            }
        };

        try {
            if (useCamera) {
                await launchCamera(options, callback);
            } else {
                await launchImageLibrary(options, callback);
            }
        } catch (error) {
            showToast(t.errorPicker || "Image picker error. Please try again.", 'error');
        }
    }, [t, showToast]);

    const handleAnalyze = useCallback(async () => {
        if (!imageData.uri) return;
        setAnalyzing(true);

        const formData = new FormData();
        formData.append('image', {
            uri: Platform.OS === 'android' ? imageData.uri : imageData.uri.replace('file://', ''),
            type: imageData.type || 'image/jpeg',
            name: imageData.name || 'upload.jpg',
        });
        
        if (selectedPlot) {
            formData.append('plotId', selectedPlot);
        }

        try {
            const response = await fetch(`${API_URL}/ai/disease-detection`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                setResult({
                    disease: data.data.disease,
                    confidence: (data.data.confidence * 100).toFixed(1) + '%',
                    description: data.data.description,
                });
            } else {
                showToast(data.error || t.errorAnalyze || "Failed to analyze image", 'error');
            }
        } catch (error) {
            console.error("Analysis Error:", error);
            showToast(t.errorServer || "Could not connect to analysis server.", 'error');
        } finally {
            setAnalyzing(false);
        }
    }, [imageData, token, selectedPlot, t, showToast]);

    if (result && !analyzing) {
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
                        {t.title?.split(' ')[0] || "Disease"}{' '}
                        <Text style={{ color: '#059669' }}>{t.title?.split(' ').slice(1).join(' ') || "Detection"}</Text>
                    </Text>
                </View>

                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 0 }]}>
                        <View style={[styles.resultHeader, { backgroundColor: '#DC2626' }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <AlertTriangle size={24} color="#FFF" />
                                <Text style={styles.resultTitle}>{t.diseaseDetected || "Disease Detected"}</Text>
                            </View>
                            <View style={styles.confidenceBadge}>
                                <Text style={styles.confidenceText}>{result.confidence} {t.match || "Match"}</Text>
                            </View>
                        </View>

                        <View style={styles.resultBody}>
                            <View style={[styles.previewContainer, { height: 200, marginBottom: 20 }]}>
                                <Image 
                                    source={{ uri: imageData.uri }} 
                                    style={styles.previewImage} 
                                    onError={(e) => console.error("Result View Image Load Error:", e.nativeEvent.error)}
                                />
                            </View>

                            <Text style={[styles.diseaseName, { color: colors.text }]}>{result.disease}</Text>

                            {result.description && (
                                <View style={[styles.remedyBox, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5', borderColor: isDark ? '#059669' : '#D1FAE5' }]}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                        <CheckCircle size={18} color="#059669" />
                                        <Text style={[styles.remedyTitle, { color: isDark ? '#A7F3D0' : '#065F46' }]}>{t.recommendedTreatment || "Recommended Treatment"}</Text>
                                    </View>
                                    <Text style={[styles.remedyText, { color: isDark ? '#D1FAE5' : '#047857' }]}>{result.description}</Text>
                                </View>
                            )}

                            <TouchableOpacity 
                                style={[styles.analyzeBtn, { backgroundColor: '#059669', marginBottom: 12 }]}
                                onPress={() => downloadReport(
                                    {
                                        result: result.disease,
                                        confidence: parseFloat(result.confidence) / 100,
                                        advice: result.description,
                                        inputs: {
                                            "Detection Model": "v2.4 Pro",
                                            "Platform": "Mobile App",
                                            "Plot Context": plots.find(p => p._id === selectedPlot)?.name || "General"
                                        }
                                    },
                                    'disease',
                                    imageData.uri
                                )}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                    <Download size={20} color="#FFF" />
                                    <Text style={styles.btnText}>{t.downloadReport || "DOWNLOAD REPORT"}</Text>
                                </View>
                            </TouchableOpacity>

                            <View style={styles.disclaimer}>
                                <Info size={14} color={colors.textSecondary} />
                                <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>{t.disclaimer || "AI diagnosis. Consult an expert for confirmation."}</Text>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {t.title?.split(' ')[0] || "Disease"}{' '}
                        <Text style={{ color: '#059669' }}>{t.title?.split(' ').slice(1).join(' ') || "Detection"}</Text>
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.hero}>
                    <Text style={[styles.title, { color: colors.text }]}>{t.heroTitle || "AI Crop Doctor"}</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t.heroSubtitle || "Upload a photo to identify diseases and get treatment advice."}</Text>
                </View>

                {/* Plot Selection */}
                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: 24 }]}>
                    <Text style={[styles.sectionHeader, { color: colors.text }]}>{t.selectPlot || "Select Affected Plot (Optional)"}</Text>
                    <PlotDropdown
                        label={t.plotLabel || "Plot"}
                        placeholder={t.selectPlotPlaceholder || "Select Plot"}
                        generalText={t.generalNoPlot || "General (No Plot)"}
                        value={plots.find(p => p._id === selectedPlot)?.name}
                        items={plots}
                        onSelect={handlePlotSelect}
                    />
                </View>

                {/* Upload Area */}
                <View style={[styles.uploadCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionHeader, { color: colors.text }]}>{t.analysisSource || "Image Analysis Source"}</Text>
                    {!imageData.uri ? (
                        <View style={styles.placeholderContainer}>
                            <TouchableOpacity style={styles.uploadOption} onPress={() => handlePickImage(true)}>
                                <View style={[styles.iconBox, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                                    <Camera size={32} color="#059669" />
                                </View>
                                <Text style={[styles.uploadText, { color: colors.text }]}>{t.takePhoto || "Take Photo"}</Text>
                            </TouchableOpacity>

                            <View style={[styles.orDivider, { borderRightColor: colors.border }]}>
                                <Text style={[styles.orText, { color: colors.textSecondary, backgroundColor: colors.surface }]}>{tCommon.or || "OR"}</Text>
                            </View>

                            <TouchableOpacity style={styles.uploadOption} onPress={() => handlePickImage(false)}>
                                <View style={[styles.iconBox, { backgroundColor: isDark ? '#1E3A8A' : '#EFF6FF' }]}>
                                    <Upload size={32} color="#3B82F6" />
                                </View>
                                <Text style={[styles.uploadText, { color: colors.text }]}>{t.uploadLibrary || "Upload Library"}</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.previewContainer}>
                            <Image 
                                source={{ uri: imageData.uri }} 
                                style={styles.previewImage} 
                                onError={(e) => console.error("Input View Image Load Error:", e.nativeEvent.error)}
                            />
                            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.8)' }]} onPress={handleReset}>
                                <X size={20} color={isDark ? '#FFF' : '#EF4444'} />
                            </TouchableOpacity>
                        </View>
                    )}

                    <TouchableOpacity
                        style={[styles.analyzeBtn, (!imageData.uri || analyzing) && styles.disabledBtn]}
                        disabled={!imageData.uri || analyzing}
                        onPress={handleAnalyze}
                    >
                        {analyzing ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                <Scan size={20} color="#FFF" />
                                <Text style={styles.btnText}>{t.startAnalysis || "START AI ANALYSIS"}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

// Plot Dropdown Component
const PlotDropdown = ({ label, value, items, onSelect, placeholder, generalText }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const { colors, isDark } = useTheme();
    const { translations } = useLanguage();
    const tCommon = translations?.common || {};

    return (
        <View style={styles.inputGroupPlain}>
            <TouchableOpacity
                style={[styles.dropdownBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
                onPress={() => setModalVisible(true)}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <MapPin size={18} color="#059669" style={{ marginRight: 8 }} />
                    <Text style={[styles.dropdownText, { color: colors.text }, !value && { color: colors.textSecondary }]}>
                        {value || placeholder || `Select ${label}`}
                    </Text>
                </View>
                <ChevronDown size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>{placeholder || `Select ${label}`}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.closeBtnSmall, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                                <Text style={[styles.closeTextSmall, { color: '#EF4444' }]}>{tCommon.close || "Close"}</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            style={[styles.item, { borderBottomColor: colors.border }]}
                            onPress={() => {
                                onSelect('');
                                setModalVisible(false);
                            }}
                        >
                            <Text style={[styles.itemText, { color: colors.text }, !value && styles.selectedItemText]}>
                                {generalText || "General (No Plot)"}
                            </Text>
                        </TouchableOpacity>
                        <FlatList
                            data={items}
                            keyExtractor={(item) => item._id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.item, { borderBottomColor: colors.border }]}
                                    onPress={() => {
                                        onSelect(item._id);
                                        setModalVisible(false);
                                    }}
                                >
                                    <View>
                                        <Text style={[styles.itemText, { color: colors.text }, item.name === value && styles.selectedItemText]}>
                                            {item.name}
                                        </Text>
                                        <Text style={[styles.itemSubText, { color: colors.textSecondary }]}>{item.area} HA • {item.location}</Text>
                                    </View>
                                    {item.name === value && <CheckCircle size={16} color="#059669" />}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, gap: 14 },
    backButton: { padding: 8, borderRadius: 10 },
    headerTitle: { fontSize: 20, fontWeight: '800' },
    content: { padding: 20 },
    section: { padding: 16, borderRadius: 20, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 1 },
    sectionHeader: { fontSize: 13, fontWeight: 'bold', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    hero: { marginBottom: 24, alignItems: 'center' },
    title: { fontSize: 28, fontWeight: '900', marginBottom: 8 },
    subtitle: { fontSize: 16, textAlign: 'center', paddingHorizontal: 20, lineHeight: 22 },
    uploadCard: { padding: 20, borderRadius: 24, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, marginBottom: 24 },
    placeholderContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 20 },
    uploadOption: { alignItems: 'center', gap: 12 },
    uploadText: { fontSize: 14, fontWeight: '700' },
    iconBox: { width: 64, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    orDivider: { height: 40, borderRightWidth: 1, justifyContent: 'center', alignItems: 'center' },
    orText: { paddingVertical: 4, paddingHorizontal: 8, fontSize: 10, fontWeight: '900' },
    previewContainer: { height: 250, borderRadius: 20, overflow: 'hidden', position: 'relative' },
    previewImage: { width: '100%', height: '100%' },
    closeBtn: { position: 'absolute', top: 12, right: 12, padding: 8, borderRadius: 20, shadowColor: '#000', shadowOpacity: 0.1, elevation: 3 },
    analyzeBtn: { backgroundColor: '#059669', padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 20, shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, elevation: 4 },
    disabledBtn: { opacity: 0.5 },
    btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    resultCard: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.1, elevation: 4 },
    resultHeader: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    resultTitle: { color: '#FFF', fontSize: 16, fontWeight: '800' },
    confidenceBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
    confidenceText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
    resultBody: { padding: 24 },
    diseaseName: { fontSize: 24, fontWeight: '900', marginBottom: 16 },
    remedyBox: { padding: 16, borderRadius: 18, borderWidth: 1, marginBottom: 20 },
    remedyTitle: { fontWeight: '800', fontSize: 15 },
    remedyText: { fontSize: 14, lineHeight: 22 },
    disclaimer: { flexDirection: 'row', justifyContent: 'center', gap: 6, alignItems: 'center', marginTop: 10 },
    disclaimerText: { fontSize: 12, fontWeight: '500' },

    inputGroupPlain: { marginBottom: 0 },
    dropdownBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, borderWidth: 1, padding: 14 },
    dropdownText: { fontSize: 16, fontWeight: '700' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: 30, borderTopRightRadius: 30, maxHeight: '85%', padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, paddingBottom: 16 },
    modalTitle: { fontSize: 20, fontWeight: '900' },
    closeBtnSmall: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
    closeTextSmall: { fontWeight: '800', fontSize: 12 },
    item: { paddingVertical: 16, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    itemText: { fontSize: 16, fontWeight: '700' },
    itemSubText: { fontSize: 12, marginTop: 2 },
    selectedItemText: { color: '#059669', fontWeight: '800' }
});

export default DiseaseDetectionScreen;
