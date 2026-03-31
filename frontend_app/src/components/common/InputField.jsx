import React from 'react';
import { View, TextInput } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import tw from 'twrnc';

const InputField = React.memo(({ icon: Icon, placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize, style, iconColor }) => {
    const { colors } = useTheme();
    const finalIconColor = iconColor || colors.textSecondary;

    return (
        <View style={[
            tw`flex-row items-center border rounded-xl px-4 h-14 mb-4`,
            { backgroundColor: colors.surface, borderColor: colors.border }
        ]}>
            {Icon && <Icon size={20} color={finalIconColor} style={tw`mr-3`} />}
            <TextInput
                style={[
                    tw`flex-1 text-base`,
                    { color: colors.text },
                    style
                ]}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
            />
        </View>
    );
});

export default InputField;
