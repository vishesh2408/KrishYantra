import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet } from 'react-native';
import { Sprout, TrendingUp, User, Home } from 'lucide-react-native';

import { useTheme } from '../context/ThemeContext';
// Import Screens
import DashboardScreen from '../screens/DashboardScreen';
import CropAdvisorScreen from '../screens/CropAdvisorScreen';
import YieldPredictorScreen from '../screens/YieldPredictorScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { useLanguage } from '../context/LanguageContext';

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
    const { colors, theme, isDark } = useTheme();
    const { translations } = useLanguage();
    const t = translations?.nav || {};

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarStyle: {
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                    backgroundColor: colors.surface,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                    elevation: 8,
                }
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={DashboardScreen}
                options={{
                    tabBarLabel: t.home || 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <Home size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="CropAdvisorTab"
                component={CropAdvisorScreen}
                options={{
                    tabBarLabel: t.cropAdvisor || 'Crop Advisor',
                    tabBarIcon: ({ color, size }) => (
                        <Sprout size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="YieldPredictorTab"
                component={YieldPredictorScreen}
                options={{
                    tabBarLabel: t.yieldPredictor || 'Predict Yield',
                    tabBarIcon: ({ color, size }) => (
                        <TrendingUp size={size} color={color} />
                    ),
                }}
            />

            <Tab.Screen
                name="ProfileTab"
                component={ProfileScreen}
                options={{
                    tabBarLabel: t.profile || 'Profile',
                    tabBarIcon: ({ focused }) => (
                        <View style={[
                            styles.profileIconContainer,
                            { backgroundColor: colors.inputBg, borderColor: colors.border },
                            focused && { backgroundColor: colors.primary, borderColor: colors.primary }
                        ]}>
                            <User size={20} color={focused ? '#FFF' : colors.textSecondary} />
                        </View>
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    profileIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    profileIconActive: {
        backgroundColor: '#10B981',
        borderColor: '#10B981',
    }
});

export default MainTabNavigator;
