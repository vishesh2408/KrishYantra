import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import tw from 'twrnc';

const Button = React.memo(({ onPress, title, variant = 'primary', loading = false, disabled = false, style, textStyle }) => {
    const { colors } = useTheme();
    const isPrimary = variant === 'primary';

    return (
        <TouchableOpacity
            style={[
                tw`h-14 rounded-xl justify-center items-center flex-row mt-2`,
                isPrimary ? tw`bg-emerald-600 shadow-lg elevation-4` : [tw`border`, { backgroundColor: colors.surface, borderColor: '#059669' }],
                (disabled || loading) && tw`opacity-70`,
                style
            ]}
            onPress={onPress}
            disabled={disabled || loading}
        >
            {loading ? (
                <ActivityIndicator color={isPrimary ? "#fff" : "#059669"} />
            ) : (
                <Text style={[
                    tw`text-base font-bold`,
                    isPrimary ? tw`text-white` : tw`text-emerald-600`,
                    textStyle
                ]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
});

export default Button;
