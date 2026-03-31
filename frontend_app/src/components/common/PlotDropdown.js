import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import { MapPin, ChevronDown, CheckCircle } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { usePlotContext } from '../../context/PlotContext';

const PlotDropdown = React.memo(({ label = "Plot", onSelect }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const { colors, isDark } = useTheme();
    const { plots, selectedPlotId, setSelectedPlotId } = usePlotContext();

    const selectedPlot = plots.find(p => p._id === selectedPlotId);
    const value = selectedPlot?.name || '';

    const handleSelect = (id) => {
        setSelectedPlotId(id);
        if (onSelect) onSelect(id);
        setModalVisible(false);
    };

    return (
        <View style={styles.inputGroup}>
            <TouchableOpacity
                style={[styles.dropdownButton, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
                onPress={() => setModalVisible(true)}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <MapPin size={18} color="#059669" style={{ marginRight: 8 }} />
                    <Text style={[styles.dropdownText, { color: colors.text }, !value && { color: colors.textSecondary }]}>
                        {value || `Select ${label}`}
                    </Text>
                </View>
                <ChevronDown size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Select {label}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                                <Text style={styles.closeButtonText}>Close</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            style={[styles.item, { borderBottomColor: colors.border }]}
                            onPress={() => handleSelect('')}
                        >
                            <Text style={[styles.itemText, { color: colors.text }, !selectedPlotId && styles.selectedItemText]}>
                                General (No Plot)
                            </Text>
                        </TouchableOpacity>
                        <FlatList
                            data={plots}
                            keyExtractor={(item) => item._id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.item, { borderBottomColor: colors.border }]}
                                    onPress={() => handleSelect(item._id)}
                                >
                                    <View>
                                        <Text style={[styles.itemText, { color: colors.text }, item._id === selectedPlotId && styles.selectedItemText]}>
                                            {item.name}
                                        </Text>
                                        <Text style={[styles.itemSubText, { color: colors.textSecondary }]}>{item.area} HA • {item.location}</Text>
                                    </View>
                                    {item._id === selectedPlotId && <CheckCircle size={16} color="#059669" />}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
});

const styles = StyleSheet.create({
    inputGroup: { flex: 1 },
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

export default PlotDropdown;
