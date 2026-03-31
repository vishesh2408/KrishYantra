import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const InputGroup = React.memo(({ label, value, onChange, icon, style, placeholder = "0", numeric = true }) => {
    const { colors } = useTheme();
    return (
        <View style={[styles.inputGroup, style]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                {icon && <View style={styles.inputIcon}>{icon}</View>}
                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={value?.toString()}
                    onChangeText={onChange}
                    keyboardType={numeric ? "numeric" : "default"}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textSecondary + '80'}
                />
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    inputGroup: { flex: 1 },
    label: { fontSize: 13, marginBottom: 6, fontWeight: '500' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1 },
    inputIcon: { paddingLeft: 12 },
    input: { flex: 1, padding: 12, fontSize: 16, fontWeight: 'bold' },
});

export default InputGroup;
