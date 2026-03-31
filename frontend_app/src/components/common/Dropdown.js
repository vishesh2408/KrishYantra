import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import { ChevronDown, CheckCircle } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

const Dropdown = React.memo(({ label, value, options = [], onSelect, icon, style, placeholder }) => {
    const [visible, setVisible] = useState(false);
    const { colors, isDark } = useTheme();

    return (
        <View style={[styles.container, style]}>
            {label ? <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text> : null}
            <TouchableOpacity
                style={[styles.dropdownBtn, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
                onPress={() => setVisible(true)}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
                    <Text style={[styles.dropdownText, { color: colors.text }, !value && { color: colors.textSecondary }]}>
                        {value || placeholder || `Select ${label || "Option"}`}
                    </Text>
                </View>
                <ChevronDown size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <Modal visible={visible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Select {label || "Option"}</Text>
                            <TouchableOpacity onPress={() => setVisible(false)} style={styles.closeBtn}>
                                <Text style={styles.closeText}>Close</Text>
                            </TouchableOpacity>
                        </View>
                        {options.length === 0 ? (
                            <View style={{ padding: 20 }}>
                                <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>No options available</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={options}
                                keyExtractor={(item) => item.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[styles.optionItem, { borderBottomColor: colors.border }]}
                                        onPress={() => {
                                            onSelect(item);
                                            setVisible(false);
                                        }}
                                    >
                                        <Text style={[styles.optionText, { color: colors.text }, item === value && styles.selected]}>
                                            {item}
                                        </Text>
                                        {item === value && <CheckCircle size={16} color="#059669" />}
                                    </TouchableOpacity>
                                )}
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
});

const styles = StyleSheet.create({
    container: { flex: 1, marginBottom: 12 },
    label: { fontSize: 13, marginBottom: 6, fontWeight: '500' },
    dropdownBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, borderWidth: 1, padding: 14, height: 50 },
    dropdownText: { fontSize: 16, fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, paddingBottom: 16, borderBottomColor: 'rgba(0,0,0,0.1)' },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    closeBtn: { padding: 4 },
    closeText: { color: '#EF4444', fontWeight: 'bold' },
    optionItem: { paddingVertical: 14, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    optionText: { fontSize: 16, fontWeight: 'bold' },
    selected: { color: '#059669' }
});

export default Dropdown;
