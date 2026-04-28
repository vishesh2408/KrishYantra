import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    ScrollView,
    ActivityIndicator,
    Alert,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MapPin, Plus, Trash2, Edit2, X, Info, Sprout, Maximize, Landmark, Navigation, Camera, Upload, Image as ImageIcon, Leaf, TrendingUp, Zap } from 'lucide-react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import plotService from '../services/plotService';
import InputField from '../components/common/InputField';
import Button from '../components/common/Button';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { usePlotContext } from '../context/PlotContext';
import { useLanguage } from '../context/LanguageContext';

// Top-level variable to persist modal state even if the component unmounts during picking
// Android kills activities on low RAM, causing the React component to remount and close the modal.
let persistentModalBackup = null;

const MyPlotsScreen = ({ navigation }) => {
    const { plots, loading, refreshPlots } = usePlotContext();
    const [modalVisible, setModalVisible] = useState(false);
    const [editingPlot, setEditingPlot] = useState(null);
    const [activeSection, setActiveSection] = useState('basic'); // 'basic', 'crop', 'yield', 'fertilizer', 'disease'
    const [isQuickEdit, setIsQuickEdit] = useState(false);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { translations } = useLanguage();
    const plotsT = translations?.plots || {};

    const [formData, setFormData] = useState({
        name: '',
        area: '',
        location: '',
        soilType: '',
        primaryCrop: '',
        description: '',
        crop: { nitrogen: '', phosphorus: '', potassium: '', ph: '', temperature: '', humidity: '', rainfall: '' },
        yield: { state: '', district: '', season: '', year: new Date().getFullYear().toString(), area: '', crop: '' },
        fertilizer: { nitrogen: '', phosphorus: '', potassium: '', phLevel: '', temperature: '', humidity: '', rainfall: '', moisture: '' },
        disease: { image: '', previewUri: '' }
    });

    const totalArea = useMemo(() => {
        return plots.reduce((acc, p) => acc + Number(p.area || 0), 0).toFixed(1);
    }, [plots]);

    const cropDiversity = useMemo(() => {
        return new Set(plots.map(p => p.primaryCrop).filter(c => c)).size;
    }, [plots]);

    useEffect(() => {
        if (persistentModalBackup) {
            setModalVisible(persistentModalBackup.modalVisible);
            setEditingPlot(persistentModalBackup.editingPlot);
            setActiveSection(persistentModalBackup.activeSection);
            setIsQuickEdit(persistentModalBackup.isQuickEdit);
            setFormData(persistentModalBackup.formData);
        }
    }, []);

    const handleSave = async () => {
        let updatePayload = {};

        // Helper to safely parse numbers, using null to ensure DB clears empty fields
        const parseNum = (v) => {
            if (v === '' || v === null || v === undefined) return null;
            const parsed = parseFloat(v);
            return isNaN(parsed) ? null : parsed;
        };

        if (isQuickEdit) {
            // Independent saves for quick edits
            if (activeSection === 'crop') {
                updatePayload = {
                    crop: {
                        nitrogen: parseNum(formData.crop.nitrogen),
                        phosphorus: parseNum(formData.crop.phosphorus),
                        potassium: parseNum(formData.crop.potassium),
                        ph: parseNum(formData.crop.ph),
                        temperature: parseNum(formData.crop.temperature),
                        humidity: parseNum(formData.crop.humidity),
                        rainfall: parseNum(formData.crop.rainfall)
                    }
                };
            } else if (activeSection === 'yield') {
                updatePayload = {
                    yield: {
                        state: formData.yield.state || null,
                        district: formData.yield.district || null,
                        season: formData.yield.season || null,
                        crop: formData.yield.crop || null,
                        year: parseNum(formData.yield.year),
                        area: parseNum(formData.yield.area)
                    }
                };
            } else if (activeSection === 'fertilizer') {
                updatePayload = {
                    fertilizer: {
                        nitrogen: parseNum(formData.fertilizer.nitrogen),
                        phosphorus: parseNum(formData.fertilizer.phosphorus),
                        potassium: parseNum(formData.fertilizer.potassium),
                        phLevel: parseNum(formData.fertilizer.phLevel),
                        temperature: parseNum(formData.fertilizer.temperature),
                        humidity: parseNum(formData.fertilizer.humidity),
                        rainfall: parseNum(formData.fertilizer.rainfall),
                        moisture: parseNum(formData.fertilizer.moisture)
                    }
                };
            } else if (activeSection === 'disease') {
                updatePayload = { disease: { image: formData.disease.image } };
            }
        } else {
            // Full save for 'basic' tab or new plot
            if (!formData.name || !formData.area || !formData.location) {
                showToast(plotsT.modal?.validation || "Please fill basic fields: Name, Area, Location", 'error');
                return;
            }
            updatePayload = {
                name: formData.name,
                area: parseNum(formData.area),
                location: formData.location,
                soilType: formData.soilType || 'Unknown',
                primaryCrop: formData.primaryCrop || '',
                description: formData.description || '',
                crop: {
                    nitrogen: parseNum(formData.crop.nitrogen),
                    phosphorus: parseNum(formData.crop.phosphorus),
                    potassium: parseNum(formData.crop.potassium),
                    ph: parseNum(formData.crop.ph),
                    temperature: parseNum(formData.crop.temperature),
                    humidity: parseNum(formData.crop.humidity),
                    rainfall: parseNum(formData.crop.rainfall)
                },
                yield: {
                    state: formData.yield.state || null,
                    district: formData.yield.district || null,
                    season: formData.yield.season || null,
                    crop: formData.yield.crop || null,
                    year: parseNum(formData.yield.year),
                    area: parseNum(formData.yield.area)
                },
                fertilizer: {
                    nitrogen: parseNum(formData.fertilizer.nitrogen),
                    phosphorus: parseNum(formData.fertilizer.phosphorus),
                    potassium: parseNum(formData.fertilizer.potassium),
                    phLevel: parseNum(formData.fertilizer.phLevel),
                    temperature: parseNum(formData.fertilizer.temperature),
                    humidity: parseNum(formData.fertilizer.humidity),
                    rainfall: parseNum(formData.fertilizer.moisture), // Mirror moisture to rainfall to prevent null in DB
                    moisture: parseNum(formData.fertilizer.moisture)
                },
                disease: { image: formData.disease.image }
            };
        }

        try {
            let res;
            if (editingPlot) {
                res = await plotService.updatePlot(editingPlot._id, updatePayload);
            } else {
                res = await plotService.createPlot(updatePayload);
            }

            if (res.data?.success) {
                showToast(editingPlot ? (plotsT.alerts?.updated || "Plot updated") : (plotsT.alerts?.created || "Plot created"), "success");
                setModalVisible(false);
                persistentModalBackup = null;
                setEditingPlot(null);
                resetForm();
                refreshPlots();
            }
        } catch (error) {
            showToast(plotsT.alerts?.failed || "Operation failed", "error");
        }
    };

    const handleDelete = (id) => {
        Alert.alert(
            plotsT.alerts?.deleteTitle || "Delete Plot",
            plotsT.alerts?.deleteMsg || "Are you sure? Historical data will remain but won't be linked to a plot.",
            [
                { text: translations?.common?.close || "Cancel", style: "cancel" },
                {
                    text: plotsT.alerts?.deleteBtn || "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const res = await plotService.deletePlot(id);
                            if (res.data?.success) {
                                showToast(plotsT.alerts?.deleted || "Plot deleted", "success");
                                refreshPlots();
                            }
                        } catch (error) {
                            showToast(plotsT.alerts?.deleteFailed || "Delete failed", "error");
                        }
                    }
                }
            ]
        );
    };

    const openModal = (plot = null, initialSection = 'basic') => {
        if (plot) {
            setEditingPlot(plot);
            setActiveSection(initialSection);
            setIsQuickEdit(initialSection !== 'basic');
            setFormData({
                name: plot.name,
                area: plot.area.toString(),
                location: plot.location,
                soilType: plot.soilType || '',
                primaryCrop: plot.primaryCrop || '',
                description: plot.description || '',
                crop: {
                    nitrogen: plot.crop?.nitrogen?.toString() || '',
                    phosphorus: plot.crop?.phosphorus?.toString() || '',
                    potassium: plot.crop?.potassium?.toString() || '',
                    ph: plot.crop?.ph?.toString() || '',
                    temperature: plot.crop?.temperature?.toString() || '',
                    humidity: plot.crop?.humidity?.toString() || '',
                    rainfall: plot.crop?.rainfall?.toString() || ''
                },
                yield: {
                    state: plot.yield?.state || '',
                    district: plot.yield?.district || '',
                    season: plot.yield?.season || '',
                    year: plot.yield?.year?.toString() || new Date().getFullYear().toString(),
                    area: plot.yield?.area?.toString() || '',
                    crop: plot.yield?.crop || ''
                },
                fertilizer: {
                    nitrogen: plot.fertilizer?.nitrogen?.toString() || '',
                    phosphorus: plot.fertilizer?.phosphorus?.toString() || '',
                    potassium: plot.fertilizer?.potassium?.toString() || '',
                    phLevel: plot.fertilizer?.phLevel?.toString() || '',
                    temperature: plot.fertilizer?.temperature?.toString() || '',
                    humidity: plot.fertilizer?.humidity?.toString() || '',
                    rainfall: plot.fertilizer?.rainfall?.toString() || '',
                    moisture: plot.fertilizer?.moisture?.toString() || ''
                },
                disease: {
                    image: plot.disease?.image || '',
                    previewUri: ''
                }
            });
        } else {
            setEditingPlot(null);
            resetForm();
        }
        setModalVisible(true);
    };

    const resetForm = () => {
        setFormData({
            name: '',
            area: '',
            location: '',
            soilType: '',
            primaryCrop: '',
            description: '',
            crop: { nitrogen: '', phosphorus: '', potassium: '', ph: '', temperature: '', humidity: '', rainfall: '' },
            yield: { state: '', district: '', season: '', year: new Date().getFullYear().toString(), area: '', crop: '' },
            fertilizer: { nitrogen: '', phosphorus: '', potassium: '', phLevel: '', temperature: '', humidity: '', rainfall: '', moisture: '' },
            disease: { image: '', previewUri: '' }
        });
        setActiveSection('basic');
        setIsQuickEdit(false);
    };

    const handlePickImage = (useCamera) => {
        persistentModalBackup = {
            modalVisible: true,
            editingPlot,
            activeSection,
            isQuickEdit,
            formData
        };

        const options = {
            mediaType: 'photo',
            quality: 0.5,
            includeBase64: false, // Turn off native base64 to prevent OOM crashes
            saveToPhotos: true, // Prevent OS from deleting cache file instantly
            maxWidth: 800,
            maxHeight: 800
        };

        const callback = (res) => {
            if (res.didCancel || res.error) return;
            if (res.assets && res.assets.length > 0) {
                const asset = res.assets[0];
                
                const newDisease = { 
                    ...formData.disease, 
                    image: asset.uri,
                    previewUri: asset.uri 
                };

                if (persistentModalBackup) {
                    persistentModalBackup.formData.disease = newDisease;
                }

                setFormData(prev => ({
                    ...prev,
                    disease: newDisease
                }));
            }
        };

        if (useCamera) {
            launchCamera(options, callback);
        } else {
            launchImageLibrary(options, callback);
        }
    };

    const renderPlotCard = ({ item }) => (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Top Accent Bar */}
            <View style={styles.cardAccent} />

            <View style={styles.cardBody}>
                {/* Card Header */}
                <View style={styles.cardHeader}>
                    <View style={[styles.iconContainer, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                        <MapPin size={24} color="#059669" />
                    </View>
                    <View style={styles.actionButtons}>
                        <TouchableOpacity onPress={() => openModal(item)} style={[styles.actionBtn, { backgroundColor: colors.inputBg }]}>
                            <Edit2 size={16} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(item._id)} style={[styles.actionBtn, styles.deleteBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                            <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Plot Name & Location */}
                <Text style={[styles.plotName, { color: colors.text }]}>{item.name}</Text>
                <View style={styles.locationRow}>
                    <Navigation size={12} color="#059669" />
                    <Text style={[styles.plotLocation, { color: colors.textSecondary }]}>{item.location}</Text>
                </View>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={[styles.statBox, { backgroundColor: colors.inputBg }]}>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{plotsT.card?.area || "AREA SIZE"}</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>{item.area} <Text style={[styles.statUnit, { color: colors.textSecondary }]}>{plotsT.card?.ha || "HA"}</Text></Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: colors.inputBg }]}>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{plotsT.card?.soilType || "SOIL TYPE"}</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>{item.soilType || (plotsT.card?.unknown || 'Unknown')}</Text>
                    </View>
                </View>

                {/* Primary Crop Badge */}
                {item.primaryCrop ? (
                    <View style={[styles.cropBadge, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                        <Sprout size={12} color="#059669" />
                        <Text style={[styles.cropBadgeText, { color: '#059669' }]}>{item.primaryCrop}</Text>
                    </View>
                ) : null}

                {/* Description */}
                <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
                    "{item.description || (plotsT.card?.noDesc || 'No description provided for this field.')}"
                </Text>
                {/* Sub-section Quick Actions */}
                <View style={[styles.quickActions, { borderTopColor: colors.border }]}>
                    <Text style={[styles.quickActionTitle, { color: colors.textSecondary }]}>{plotsT.analysisLabel || "ANALYSIS INPUTS:"}</Text>
                    <View style={styles.quickActionRow}>
                        <TouchableOpacity 
                            onPress={() => openModal(item, 'crop')} 
                            style={[styles.miniAction, { backgroundColor: (item.crop && Object.values(item.crop).some(v => v !== undefined && v !== null)) ? '#ECFDF5' : colors.inputBg }]}
                        >
                            <Leaf size={14} color={(item.crop && Object.values(item.crop).some(v => v !== undefined && v !== null)) ? '#059669' : colors.textSecondary} />
                            <Text style={[styles.miniActionText, { color: (item.crop && Object.values(item.crop).some(v => v !== undefined && v !== null)) ? '#059669' : colors.textSecondary }]}>{plotsT.tabs?.crop || "CROP"}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={() => openModal(item, 'yield')} 
                            style={[styles.miniAction, { backgroundColor: (item.yield && (item.yield.state || item.yield.crop)) ? '#ECFDF5' : colors.inputBg }]}
                        >
                            <TrendingUp size={14} color={(item.yield && (item.yield.state || item.yield.crop)) ? '#059669' : colors.textSecondary} />
                            <Text style={[styles.miniActionText, { color: (item.yield && (item.yield.state || item.yield.crop)) ? '#059669' : colors.textSecondary }]}>{plotsT.tabs?.yield || "YIELD"}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={() => openModal(item, 'fertilizer')} 
                            style={[styles.miniAction, { backgroundColor: (item.fertilizer && Object.values(item.fertilizer).some(v => v !== undefined && v !== null)) ? '#ECFDF5' : colors.inputBg }]}
                        >
                            <Zap size={14} color={(item.fertilizer && Object.values(item.fertilizer).some(v => v !== undefined && v !== null)) ? '#059669' : colors.textSecondary} />
                            <Text style={[styles.miniActionText, { color: (item.fertilizer && Object.values(item.fertilizer).some(v => v !== undefined && v !== null)) ? '#059669' : colors.textSecondary }]}>{plotsT.tabs?.fertilizer || "FERTILIZER"}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={() => openModal(item, 'disease')} 
                            style={[styles.miniAction, { backgroundColor: item.disease?.image ? '#ECFDF5' : colors.inputBg }]}
                        >
                            <Camera size={14} color={item.disease?.image ? '#059669' : colors.textSecondary} />
                            <Text style={[styles.miniActionText, { color: item.disease?.image ? '#059669' : colors.textSecondary }]}>{plotsT.tabs?.disease || "DISEASE"}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header with Back Navigation */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>{plotsT.title || 'My Farm'} <Text style={{ color: '#059669' }}>{plotsT.titleAccent || 'Plots'}</Text></Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{plotsT.subtitle || 'Manage and monitor your fields with precision'}</Text>
                </View>
                <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
                    <Plus size={22} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Stats Summary Cards */}
            <View style={styles.statsRow}>
                <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.summaryIcon, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                        <Landmark size={20} color="#059669" />
                    </View>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>{plots.length}</Text>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{plotsT.stats?.total || "TOTAL PLOTS"}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.summaryIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
                        <Maximize size={20} color="#3B82F6" />
                    </View>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>{totalArea} <Text style={[styles.summaryUnit, { color: colors.textSecondary }]}>{plotsT.stats?.unit || "HA"}</Text></Text>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{plotsT.stats?.area || "TOTAL AREA"}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.summaryIcon, { backgroundColor: isDark ? '#332301' : '#FFFBEB' }]}>
                        <Sprout size={20} color="#F59E0B" />
                    </View>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>{cropDiversity}</Text>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{plotsT.stats?.crops || "CROPS"}</Text>
                </View>
            </View>

            {/* Plot List */}
            {loading && plots.length === 0 ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#059669" />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>{plotsT.empty?.loading || "Loading your fields..."}</Text>
                </View>
            ) : (
                <FlatList
                    data={plots}
                    renderItem={renderPlotCard}
                    keyExtractor={item => item._id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={[styles.emptyContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <View style={[styles.emptyIconCircle, { backgroundColor: colors.inputBg }]}>
                                <MapPin size={40} color={colors.textSecondary} />
                            </View>
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>{plotsT.empty?.title || "No Plots Found"}</Text>
                            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                                {plotsT.empty?.desc || "Start by adding your first farm plot to begin precision tracking and soil analysis."}
                            </Text>
                            <TouchableOpacity style={styles.emptyBtn} onPress={() => openModal()}>
                                <Plus size={18} color="#FFF" />
                                <Text style={styles.emptyBtnText}>{plotsT.empty?.btn || "Register First Plot"}</Text>
                            </TouchableOpacity>
                        </View>
                    }
                    refreshing={loading}
                    onRefresh={refreshPlots}
                />
            )}

            {/* Add/Edit Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
            >
                <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
                    <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
                        <View style={[styles.modalHeader, { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 16 }]}>
                            <View>
                                <Text style={[styles.modalTitle, { color: colors.text }]}>{editingPlot ? (plotsT.modal?.refine || 'Refine Plot') : (plotsT.modal?.register || 'Register New Plot')}</Text>
                                <Text style={[styles.modalBadge, { color: colors.textSecondary }]}>{plotsT.modal?.systemRegistry || "KRISHYANTRA PRECISION SYSTEM"}</Text>
                            </View>
                            <TouchableOpacity onPress={() => { setModalVisible(false); persistentModalBackup = null; }} style={[styles.modalCloseBtn, { backgroundColor: colors.inputBg }]}>
                                <X size={22} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {/* Section Selector */}
                        <View style={styles.sectionSelectorContainer}>
                            <View style={styles.sectionSelectorContent}>
                            {[
                                { id: 'basic', label: plotsT.tabs?.basic || 'BASIC' },
                                { id: 'crop', label: plotsT.tabs?.crop || 'CROP' },
                                { id: 'yield', label: plotsT.tabs?.yield || 'YIELD' },
                                { id: 'fertilizer', label: plotsT.tabs?.fertilizer || 'FERTILIZER' },
                                { id: 'disease', label: plotsT.tabs?.disease || 'DISEASE' }
                            ].filter(s => !isQuickEdit || s.id === activeSection).map(section => (
                                <TouchableOpacity 
                                    key={section.id} 
                                    onPress={() => setActiveSection(section.id)}
                                    style={[
                                        styles.sectionBtn, 
                                        { backgroundColor: activeSection === section.id ? '#059669' : colors.inputBg }
                                    ]}
                                >
                                    <Text style={[styles.sectionBtnText, { color: activeSection === section.id ? '#FFF' : colors.textSecondary }]}>
                                        {section.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                            </View>
                        </View>

                        <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
                            {activeSection === 'basic' && (
                                <>
                                    <InputField
                                        label={plotsT.modal?.labels?.name || "Plot Name"}
                                        placeholder={plotsT.modal?.placeholders?.name || "e.g. North Ridge Field"}
                                        value={formData.name}
                                        onChangeText={(val) => setFormData({ ...formData, name: val })}
                                    />
                                    <InputField
                                        label={plotsT.modal?.labels?.area || "Area (HA)"}
                                        placeholder={plotsT.modal?.placeholders?.area || "e.g. 2.5"}
                                        value={formData.area}
                                        onChangeText={(val) => setFormData({ ...formData, area: val })}
                                        keyboardType="numeric"
                                    />
                                    <InputField
                                        label={plotsT.modal?.labels?.location || "Location"}
                                        placeholder={plotsT.modal?.placeholders?.location || "Village or GPS"}
                                        value={formData.location}
                                        onChangeText={(val) => setFormData({ ...formData, location: val })}
                                    />
                                    <InputField
                                        label={plotsT.modal?.labels?.soil || "Soil Composition"}
                                        placeholder={plotsT.modal?.placeholders?.soil || "e.g. Black Soil, Alluvial"}
                                        value={formData.soilType}
                                        onChangeText={(val) => setFormData({ ...formData, soilType: val })}
                                    />
                                    <InputField
                                        label={plotsT.modal?.labels?.crop || "Main Crop / Variant"}
                                        placeholder={plotsT.modal?.placeholders?.crop || "e.g. Basmati Rice"}
                                        value={formData.primaryCrop}
                                        onChangeText={(val) => setFormData({ ...formData, primaryCrop: val })}
                                    />
                                    <InputField
                                        label={plotsT.modal?.labels?.notes || "Technical Notes"}
                                        placeholder={plotsT.modal?.placeholders?.notes || "Any specific characteristics..."}
                                        value={formData.description}
                                        onChangeText={(val) => setFormData({ ...formData, description: val })}
                                        multiline
                                        numberOfLines={3}
                                    />
                                </>
                            )}

                            {activeSection === 'crop' && (
                                <>
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Nitrogen (N)" placeholder="e.g. 50" value={formData.crop.nitrogen} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, nitrogen: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Phosphorus (P)" placeholder="e.g. 40" value={formData.crop.phosphorus} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, phosphorus: v } })} keyboardType="numeric" />
                                        </View>
                                    </View>
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Potassium (K)" placeholder="e.g. 30" value={formData.crop.potassium} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, potassium: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="pH Level" placeholder="e.g. 6.5" value={formData.crop.ph} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, ph: v } })} keyboardType="numeric" />
                                        </View>
                                    </View>
                                    <InputField label="Avg Rainfall (mm)" placeholder="e.g. 1200" value={formData.crop.rainfall} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, rainfall: v } })} keyboardType="numeric" />
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Temp (°C)" placeholder="e.g. 28" value={formData.crop.temperature} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, temperature: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Humidity (%)" placeholder="e.g. 70" value={formData.crop.humidity} onChangeText={v => setFormData({ ...formData, crop: { ...formData.crop, humidity: v } })} keyboardType="numeric" />
                                        </View>
                                    </View>
                                </>
                            )}

                            {activeSection === 'yield' && (
                                <>
                                    <InputField label="State" placeholder="e.g. Punjab" value={formData.yield.state} onChangeText={v => setFormData({ ...formData, yield: { ...formData.yield, state: v } })} />
                                    <InputField label="District" placeholder="e.g. Patiala" value={formData.yield.district} onChangeText={v => setFormData({ ...formData, yield: { ...formData.yield, district: v } })} />
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Area (HA)" placeholder="e.g. 2.5" value={formData.yield.area} onChangeText={v => setFormData({ ...formData, yield: { ...formData.yield, area: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Crop Name" placeholder="e.g. Rice" value={formData.yield.crop} onChangeText={v => setFormData({ ...formData, yield: { ...formData.yield, crop: v } })} />
                                        </View>
                                    </View>
                                    <InputField label="Preferred Season" placeholder="e.g. Kharif" value={formData.yield.season} onChangeText={v => setFormData({ ...formData, yield: { ...formData.yield, season: v } })} />
                                    <InputField label="Base Year" placeholder="e.g. 2024" value={formData.yield.year} onChangeText={v => setFormData({ ...formData, yield: { ...formData.yield, year: v } })} keyboardType="numeric" />
                                </>
                            )}

                            {activeSection === 'fertilizer' && (
                                <>
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="N Value" placeholder="e.g. 90" value={formData.fertilizer.nitrogen} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, nitrogen: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="P Value" placeholder="e.g. 42" value={formData.fertilizer.phosphorus} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, phosphorus: v } })} keyboardType="numeric" />
                                        </View>
                                    </View>
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="K Value" placeholder="e.g. 43" value={formData.fertilizer.potassium} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, potassium: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="pH Level" placeholder="e.g. 6.5" value={formData.fertilizer.phLevel} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, phLevel: v } })} keyboardType="numeric" />
                                        </View>
                                    </View>
                                    <InputField label="Soil Moisture (%)" placeholder="e.g. 35" value={formData.fertilizer.moisture} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, moisture: v } })} keyboardType="numeric" />
                                    <View style={styles.formRow}>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Temp" placeholder="e.g. 25" value={formData.fertilizer.temperature} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, temperature: v } })} keyboardType="numeric" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <InputField label="Humidity" placeholder="e.g. 60" value={formData.fertilizer.humidity} onChangeText={v => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, humidity: v } })} keyboardType="numeric" />
                                        </View>
                                    </View>
                                </>
                            )}

                            {activeSection === 'disease' && (
                                <>
                                    <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{translations?.diseaseDetection?.sourceLabel || "DISEASE ANALYSIS SOURCE"}</Text>
                                    
                                    {formData.disease.image || formData.disease.previewUri ? (
                                        <View style={styles.imagePreviewContainer}>
                                            <Image 
                                                source={{ uri: formData.disease.previewUri || formData.disease.image }} 
                                                style={styles.imagePreview} 
                                                onError={(e) => console.log('Image Load Error:', e.nativeEvent.error)}
                                            />
                                            <TouchableOpacity 
                                                style={styles.removeImageBtn} 
                                                onPress={() => setFormData({ ...formData, disease: { image: '', previewUri: '' } })}
                                            >
                                                <X size={16} color="#FFF" />
                                            </TouchableOpacity>
                                        </View>
                                    ) : (
                                        <View style={styles.imagePlaceholder}>
                                            <TouchableOpacity style={styles.imageBtn} onPress={() => handlePickImage(true)}>
                                                <View style={[styles.imageIconBox, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                                                    <Camera size={24} color="#059669" />
                                                </View>
                                                <Text style={[styles.imageBtnText, { color: colors.text }]}>{translations?.diseaseDetection?.camera || "Camera"}</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.imageBtn} onPress={() => handlePickImage(false)}>
                                                <View style={[styles.imageIconBox, { backgroundColor: isDark ? '#1E3A8A' : '#EFF6FF' }]}>
                                                    <Upload size={24} color="#3B82F6" />
                                                </View>
                                                <Text style={[styles.imageBtnText, { color: colors.text }]}>{translations?.diseaseDetection?.gallery || "Gallery"}</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}

                                    <View style={[styles.infoCard, { backgroundColor: colors.inputBg, borderStyle: 'dashed', marginTop: 20 }]}>
                                        <Info size={18} color={colors.textSecondary} />
                                        <Text style={[styles.infoText, { color: colors.textSecondary }]}>{translations?.diseaseDetection?.autoLoadInfo || "This image will be automatically loaded when you open the Disease Detection tool."}</Text>
                                    </View>
                                </>
                            )}

                            <View style={styles.modalFooter}>
                                <TouchableOpacity onPress={() => { setModalVisible(false); persistentModalBackup = null; }} style={styles.abortBtn}>
                                    <Text style={[styles.abortBtnText, { color: colors.textSecondary }]}>{plotsT.actions?.abort || "ABORT"}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleSave} style={styles.submitBtn}>
                                    <Text style={styles.submitBtnText}>{editingPlot ? (plotsT.actions?.commit || 'COMMIT UPDATES') : (plotsT.actions?.register || 'SYSTEM REGISTRY')}</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 8, borderRadius: 12 },
    headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 12, fontWeight: '600', marginTop: 2 },
    addButton: { width: 44, height: 44, backgroundColor: '#059669', borderRadius: 14, justifyContent: 'center', alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 16 },
    summaryCard: { flex: 1, padding: 16, borderRadius: 24, borderWidth: 1, alignItems: 'flex-start' },
    summaryIcon: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    summaryValue: { fontSize: 22, fontWeight: '900' },
    summaryUnit: { fontSize: 12, fontWeight: '600' },
    summaryLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 2 },
    listContent: { padding: 20, paddingBottom: 40 },
    card: { borderRadius: 24, marginBottom: 16, borderWidth: 1, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2 },
    cardAccent: { height: 3, backgroundColor: '#059669' },
    cardBody: { padding: 20 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    iconContainer: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    actionButtons: { flexDirection: 'row', gap: 8 },
    actionBtn: { padding: 10, borderRadius: 12 },
    deleteBtn: { },
    plotName: { fontSize: 20, fontWeight: '900', letterSpacing: -0.3, textTransform: 'uppercase', marginBottom: 6 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
    plotLocation: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
    statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 14 },
    statBox: { flex: 1, borderRadius: 16, padding: 14 },
    statLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
    statValue: { fontSize: 17, fontWeight: '900' },
    statUnit: { fontSize: 11, fontWeight: '600' },
    cropBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 12 },
    cropBadgeText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
    description: { fontSize: 13, fontStyle: 'italic', fontWeight: '500', lineHeight: 20 },
    quickActions: { marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
    quickActionTitle: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 12 },
    quickActionRow: { flexDirection: 'row', gap: 6 },
    miniAction: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: 10 },
    miniActionText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 16, fontWeight: '800', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 32, borderRadius: 28, borderWidth: 2, borderStyle: 'dashed' },
    emptyIconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    emptyTitle: { fontSize: 22, fontWeight: '900', marginBottom: 8 },
    emptySubtext: { fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 22, fontWeight: '500' },
    emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#059669', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16, shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    emptyBtnText: { color: '#FFF', fontWeight: '900', fontSize: 14 },
    modalOverlay: { flex: 1, justifyContent: 'flex-end' },
    modalContainer: { borderTopLeftRadius: 32, borderTopRightRadius: 32, height: '85%', padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
    modalTitle: { fontSize: 24, fontWeight: '900', textTransform: 'uppercase', letterSpacing: -0.5 },
    modalBadge: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginTop: 4 },
    modalCloseBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
    modalForm: { flex: 1 },
    modalFooter: { flexDirection: 'row', gap: 12, marginVertical: 24 },
    abortBtn: { flex: 1, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
    abortBtnText: { fontWeight: '900', fontSize: 11, letterSpacing: 1 },
    submitBtn: { flex: 2, backgroundColor: '#059669', paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    submitBtnText: { color: '#FFF', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
    submitBtnText: { color: '#FFF', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
    sectionSelectorContainer: { height: 42, marginBottom: 20 },
    sectionSelectorContent: { flexDirection: 'row', width: '100%', gap: 4 },
    sectionBtn: { flex: 1, height: 38, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    sectionBtnText: { fontSize: 9.2, fontWeight: '900', letterSpacing: 0.1 },
    formRow: { flexDirection: 'row', gap: 12 },
    sectionLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 16, marginTop: 8 },
    imagePlaceholder: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 30, borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: '#CBD5E1' },
    imageBtn: { alignItems: 'center', gap: 8 },
    imageIconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
    imageBtnText: { fontSize: 12, fontWeight: '700' },
    imagePreviewContainer: { position: 'relative', height: 200, borderRadius: 20, overflow: 'hidden' },
    imagePreview: { width: '100%', height: '100%' },
    removeImageBtn: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', padding: 6, borderRadius: 15 }
});

export default MyPlotsScreen;
