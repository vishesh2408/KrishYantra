import React, { useContext, lazy, Suspense } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { View, ActivityIndicator, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';

const LoadingFallback = () => {
    const { colors } = useTheme();
    return (
        <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primary} />
        </View>
    );
};

const withSuspense = (LazyComponent) => (props) => (
    <Suspense fallback={<LoadingFallback />}>
        <LazyComponent {...props} />
    </Suspense>
);

// Eagerly Load Critical Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';

// Lazy Load Feature Screens
// Lazy Load Feature Screens
const AgronomistDashboardScreen = lazy(() => import('../screens/AgronomistDashboardScreen'));
const AdminDashboardScreen = lazy(() => import('../screens/AdminDashboardScreen'));
const CropAdvisorScreen = lazy(() => import('../screens/CropAdvisorScreen'));
const YieldPredictorScreen = lazy(() => import('../screens/YieldPredictorScreen'));
const PrecisionFarmingScreen = lazy(() => import('../screens/PrecisionFarmingScreen'));
import MarketInsightsScreen from '../screens/MarketInsightsScreen';
const HistoryScreen = lazy(() => import('../screens/HistoryScreen'));
const ProfileScreen = lazy(() => import('../screens/ProfileScreen'));
const ChatScreen = lazy(() => import('../screens/ChatScreen'));
const DiseaseDetectionScreen = lazy(() => import('../screens/DiseaseDetectionScreen'));
const SettingsScreen = lazy(() => import('../screens/SettingsScreen'));
const AnalyticsScreen = lazy(() => import('../screens/AnalyticsScreen'));
const FertilizerPredictionScreen = lazy(() => import('../screens/FertilizerPredictionScreen'));
const MyPlotsScreen = lazy(() => import('../screens/MyPlotsScreen'));
const PrivacyPolicyScreen = lazy(() => import('../screens/legal/PrivacyPolicyScreen'));
const FAQScreen = lazy(() => import('../screens/legal/FAQScreen'));
const TermsOfServiceScreen = lazy(() => import('../screens/legal/TermsOfServiceScreen'));
const DataSafetyScreen = lazy(() => import('../screens/legal/DataSafetyScreen'));
const TargetAudienceScreen = lazy(() => import('../screens/legal/TargetAudienceScreen'));
const AccountDeletionScreen = lazy(() => import('../screens/legal/AccountDeletionScreen'));
const SecurityPrivacyScreen = lazy(() => import('../screens/SecurityPrivacyScreen'));

import MainTabNavigator from './MainTabNavigator';

const Stack = createNativeStackNavigator();

const CustomBackButton = ({ onPress }) => {
    const { colors } = useTheme();
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.backButton, { backgroundColor: colors.inputBg }]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
            <ArrowLeft size={28} color={colors.text} strokeWidth={3} />
        </TouchableOpacity>
    );
};

const AppNavigator = () => {
    const { user, loading } = useContext(AuthContext);
    const { isDark, colors, theme } = useTheme();

    if (loading) {
        return <LoadingFallback />;
    }

    const navigationTheme = isDark ? {
        ...DarkTheme,
        colors: {
            ...DarkTheme.colors,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
            primary: colors.primary,
        }
    } : {
        ...DefaultTheme,
        colors: {
            ...DefaultTheme.colors,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
            primary: colors.primary,
        }
    };

    return (
        <NavigationContainer theme={navigationTheme}>
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor={colors.surface}
                translucent={false}
            />
            <Stack.Navigator
                screenOptions={({ navigation }) => ({
                    headerShown: true,
                    headerTitle: '', // clear title to avoid clutter
                    headerShadowVisible: false,
                    headerTransparent: true, // Float over content
                    headerBackVisible: false, // Turn off default to use our custom one fully
                    headerLeft: (props) => (
                        props.canGoBack ? <CustomBackButton onPress={props.onPress || navigation.goBack} /> : null
                    )
                })}
            >
                {/* Main Tab Navigator (Home) */}
                <Stack.Screen
                    name="MainTabs"
                    component={MainTabNavigator}
                    options={{ headerShown: false }}
                />

                {/* Legacy Dashboard (Optional or Specific Use) */}
                <Stack.Screen
                    name="Dashboard"
                    component={DashboardScreen}
                    options={{ headerShown: false }}
                />

                {/* Auth Screens - NEED Back Button to return to Landing/Dashboard */}
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
                <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

                {/* Role Dashboards - Custom Headers */}
                <Stack.Screen
                    name="Agronomist"
                    component={withSuspense(AgronomistDashboardScreen)}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="Admin"
                    component={withSuspense(AdminDashboardScreen)}
                    options={{ headerShown: false }}
                />

                {/* Feature Screens - Inherit Back Button */}
                <Stack.Screen name="CropAdvisor" component={withSuspense(CropAdvisorScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="YieldPredictor" component={withSuspense(YieldPredictorScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="PrecisionFarming" component={withSuspense(PrecisionFarmingScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="MarketInsights" component={MarketInsightsScreen} options={{ headerShown: false }} />
                <Stack.Screen name="History" component={withSuspense(HistoryScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="Profile" component={withSuspense(ProfileScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="Chat" component={withSuspense(ChatScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="DiseaseDetection" component={withSuspense(DiseaseDetectionScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="Settings" component={withSuspense(SettingsScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="Analytics" component={withSuspense(AnalyticsScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="FertilizerPrediction" component={withSuspense(FertilizerPredictionScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="MyPlots" component={withSuspense(MyPlotsScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="PrivacyPolicy" component={withSuspense(PrivacyPolicyScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="FAQ" component={withSuspense(FAQScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="TermsOfService" component={withSuspense(TermsOfServiceScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="DataSafety" component={withSuspense(DataSafetyScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="TargetAudience" component={withSuspense(TargetAudienceScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="AccountDeletion" component={withSuspense(AccountDeletionScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="SecurityPrivacy" component={withSuspense(SecurityPrivacyScreen)} options={{ headerShown: false }} />
                <Stack.Screen name="Capabilities" component={withSuspense(lazy(() => import('../screens/legal/CapabilitiesScreen')))} options={{ headerShown: false }} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC'
    },
    backButton: {
        marginLeft: 8,
        marginTop: 4, // Adjust for status bar if needed, though transparent header usually handles safe area reasonably well
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.7)', // Subtle background to ensure visibility over images
        borderRadius: 20,
    }
});

export default AppNavigator;
