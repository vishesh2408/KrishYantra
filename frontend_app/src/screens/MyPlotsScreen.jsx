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
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MapPin, Plus, Trash2, Edit2, X, Info, Sprout, Maximize, Landmark, Navigation } from 'lucide-react-native';
import plotService from '../services/plotService';
import InputField from '../components/common/InputField';
import Button from '../components/common/Button';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { usePlotContext } from '../context/PlotContext';

const MyPlotsScreen = ({ navigation }) => {
    const { plots, loading, refreshPlots } = usePlotContext();
    const [modalVisible, setModalVisible] = useState(false);
    const [editingPlot, setEditingPlot] = useState(null);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();

    const [formData, setFormData] = useState({
        name: '',
        area: '',
        location: '',
        soilType: '',
        primaryCrop: '',
        description: ''
    });

    const totalArea = useMemo(() => {
        return plots.reduce((acc, p) => acc + Number(p.area || 0), 0).toFixed(1);
    }, [plots]);

    const cropDiversity = useMemo(() => {
        return new Set(plots.map(p => p.primaryCrop).filter(c => c)).size;
    }, [plots]);

    const handleSave = async () => {
        if (!formData.name || !formData.area || !formData.location) {
            showToast("Please fill all required fields", "error");
            return;
        }

        try {
            let res;
            if (editingPlot) {
                res = await plotService.updatePlot(editingPlot._id, formData);
            } else {
                res = await plotService.createPlot(formData);
            }

            if (res.data?.success) {
                showToast(editingPlot ? "Plot updated" : "Plot created", "success");
                setModalVisible(false);
                setEditingPlot(null);
                resetForm();
                refreshPlots();
            }
        } catch (error) {
            showToast("Operation failed", "error");
        }
    };

    const handleDelete = (id) => {
        Alert.alert(
            "Delete Plot",
            "Are you sure? Historical data will remain but won't be linked to a plot.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const res = await plotService.deletePlot(id);
                            if (res.data?.success) {
                                showToast("Plot deleted", "success");
                                refreshPlots();
                            }
                        } catch (error) {
                            showToast("Delete failed", "error");
                        }
                    }
                }
            ]
        );
    };

    const openModal = (plot = null) => {
        if (plot) {
            setEditingPlot(plot);
            setFormData({
                name: plot.name,
                area: plot.area.toString(),
                location: plot.location,
                soilType: plot.soilType || '',
                primaryCrop: plot.primaryCrop || '',
                description: plot.description || ''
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
            description: ''
        });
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
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>AREA SIZE</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>{item.area} <Text style={[styles.statUnit, { color: colors.textSecondary }]}>HA</Text></Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: colors.inputBg }]}>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>SOIL TYPE</Text>
                        <Text style={[styles.statValue, { color: colors.text }]}>{item.soilType || 'Unknown'}</Text>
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
                    "{item.description || 'No description provided for this field.'}"
                </Text>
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
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Farm <Text style={{ color: '#059669' }}>Plots</Text></Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Manage and monitor your fields with precision</Text>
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
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>TOTAL PLOTS</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.summaryIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
                        <Maximize size={20} color="#3B82F6" />
                    </View>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>{totalArea} <Text style={[styles.summaryUnit, { color: colors.textSecondary }]}>HA</Text></Text>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>TOTAL AREA</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.summaryIcon, { backgroundColor: isDark ? '#332301' : '#FFFBEB' }]}>
                        <Sprout size={20} color="#F59E0B" />
                    </View>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>{cropDiversity}</Text>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>CROPS</Text>
                </View>
            </View>

            {/* Plot List */}
            {loading && plots.length === 0 ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#059669" />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading your fields...</Text>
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
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Plots Found</Text>
                            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                                Start by adding your first farm plot to begin precision tracking and soil analysis.
                            </Text>
                            <TouchableOpacity style={styles.emptyBtn} onPress={() => openModal()}>
                                <Plus size={18} color="#FFF" />
                                <Text style={styles.emptyBtnText}>Register First Plot</Text>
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
                                <Text style={[styles.modalTitle, { color: colors.text }]}>{editingPlot ? 'Refine Plot' : 'Register New Plot'}</Text>
                                <Text style={[styles.modalBadge, { color: colors.textSecondary }]}>KRISHYANTRA PRECISION SYSTEM</Text>
                            </View>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.modalCloseBtn, { backgroundColor: colors.inputBg }]}>
                                <X size={22} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
                            <InputField
                                label="Plot Identification *"
                                placeholder="e.g. North Ridge Field"
                                value={formData.name}
                                onChangeText={(val) => setFormData({ ...formData, name: val })}
                            />
                            <InputField
                                label="Total Area (Hectares) *"
                                placeholder="e.g. 2.5"
                                value={formData.area}
                                onChangeText={(val) => setFormData({ ...formData, area: val })}
                                keyboardType="numeric"
                            />
                            <InputField
                                label="Geographical Location *"
                                placeholder="Village, District or GPS"
                                value={formData.location}
                                onChangeText={(val) => setFormData({ ...formData, location: val })}
                            />
                            <InputField
                                label="Soil Composition"
                                placeholder="e.g. Black Soil, Alluvial"
                                value={formData.soilType}
                                onChangeText={(val) => setFormData({ ...formData, soilType: val })}
                            />
                            <InputField
                                label="Main Crop / Variant"
                                placeholder="e.g. Basmati Rice"
                                value={formData.primaryCrop}
                                onChangeText={(val) => setFormData({ ...formData, primaryCrop: val })}
                            />
                            <InputField
                                label="Technical Notes"
                                placeholder="Any specific characteristics..."
                                value={formData.description}
                                onChangeText={(val) => setFormData({ ...formData, description: val })}
                                multiline
                                numberOfLines={3}
                            />

                            <View style={styles.modalFooter}>
                                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.abortBtn}>
                                    <Text style={[styles.abortBtnText, { color: colors.textSecondary }]}>ABORT</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleSave} style={styles.submitBtn}>
                                    <Text style={styles.submitBtnText}>{editingPlot ? 'COMMIT UPDATES' : 'SYSTEM REGISTRY'}</Text>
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
});

export default MyPlotsScreen;
