import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import tw from 'twrnc';

const AuthHeader = ({ title, subtitle, icon: Icon, iconColor = "#059669" }) => {
    const { colors, isDark } = useTheme();
    return (
        <View style={tw`items-center mb-8`}>
            <View style={[tw`w-16 h-16 rounded-2xl justify-center items-center mb-4`, { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }]}>
                <Icon size={32} color={iconColor} />
            </View>
            <Text style={[tw`text-2xl font-bold mb-2`, { color: colors.text }]}>{title}</Text>
            <Text style={[tw`text-base`, { color: colors.textSecondary }]}>{subtitle}</Text>
        </View>
    );
};

export default AuthHeader;
