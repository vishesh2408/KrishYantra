import React from 'react';
import { View, TextInput, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import tw from 'twrnc';

const InputField = React.memo(({ label, icon: Icon, placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize, style, iconColor, multiline, numberOfLines }) => {
    const { colors } = useTheme();
    const finalIconColor = iconColor || colors.textSecondary;

    return (
        <View style={tw`mb-4`}>
            {label && <Text style={[tw`text-xs font-bold mb-2 uppercase`, { color: colors.textSecondary, letterSpacing: 0.5 }]}>{label}</Text>}
            <View style={[
                tw`flex-row items-center border rounded-xl px-4`,
                { 
                    backgroundColor: colors.surface, 
                    borderColor: colors.border,
                    minHeight: 56,
                    height: multiline ? undefined : 56 
                }
            ]}>
                {Icon && <Icon size={20} color={finalIconColor} style={tw`mr-3`} />}
                <TextInput
                    style={[
                        tw`flex-1 text-base py-3`,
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
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    textAlignVertical={multiline ? 'top' : 'center'}
                />
            </View>
        </View>
    );
});

export default InputField;
