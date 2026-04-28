import React, { useContext, useCallback, useState, useEffect } from 'react';
import axios from 'axios';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Modal,
    TouchableWithoutFeedback,
    Image,
    Platform,
    LayoutAnimation,
    UIManager,
    Alert,
    Linking,
    FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthContext from '../features/auth/context/AuthContext';
import { LogOut, LogIn, TrendingUp, Droplets, Sprout, Globe, ArrowRight, History, MessageSquare, Menu, X, Microscope, FlaskConical, BarChart3, User, Bell, UserPlus, ChevronDown, ChevronUp, Leaf, MapPin, Sun, Moon, Mail } from 'lucide-react-native';
import WeatherWidget from '../components/WeatherWidget';
import WeatherDashboard from '../components/WeatherDashboard';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import JoinAgronomistModal from '../components/JoinAgronomistModal';
import { API_URL } from '../config';
import tw from 'twrnc';
const heroBg = require('../assets/hero.png');

// LayoutAnimation is enabled by default in the New Architecture, 
// and setLayoutAnimationEnabledExperimental is a no-op.
// Keeping the check only for older versions if needed, but removing to clear warning.

const SideMenuItem = ({ icon, label, onPress }) => {
    const { colors } = useTheme();
    return (
        <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={onPress}>
            <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: colors.inputBg }]}>
                {icon}
            </View>
            <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{label}</Text>
        </TouchableOpacity>
    );
};

const FeatureCard = React.memo(({ title, desc, icon, bgColor, onPress }) => {
    const { colors } = useTheme();
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={[tw`p-4 rounded-3xl border shadow-sm elevation-2 mb-4 w-[48%]`, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
            <View style={[tw`w-12 h-12 rounded-2xl items-center justify-center mb-3`, { backgroundColor: bgColor }]}>
                {icon}
            </View>
            <Text style={[tw`text-base font-black mb-1`, { color: colors.text }]}>{title}</Text>
            <Text style={[tw`text-xs font-semibold leading-4`, { color: colors.textSecondary }]}>{desc}</Text>
        </TouchableOpacity>
    );
});

const DashboardScreen = ({ navigation }) => {
    const { user, logout } = useContext(AuthContext);
    const { translations, toggleLanguage, language } = useLanguage();
    const { theme, toggleTheme, isDark, colors } = useTheme();
    const t = translations?.dashboard || {};
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAgronomistModalOpen, setIsAgronomistModalOpen] = useState(false);
    const [alerts, setAlerts] = useState([]);
    const [activeAlertIndex, setActiveAlertIndex] = useState(0);

    const fetchAlerts = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/alerts?lang=${language}`);
            if (res.data.success) {
                setAlerts(res.data.data);
            }
        } catch (err) {
            console.error("Alerts fetch error", err);
        }
    }, [language, API_URL]);

    useEffect(() => {
        fetchAlerts();
    }, [fetchAlerts]);

    useEffect(() => {
        if (alerts.length > 2) {
            const timer = setInterval(() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setActiveAlertIndex(current => (current + 1) % alerts.length);
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [alerts]);

    const handleNavigate = useCallback((screen) => {
        setIsMenuOpen(false);
        navigation.navigate(screen);
    }, [navigation]);

    const handleLogout = useCallback(() => {
        setIsMenuOpen(false);
        logout();
        navigation.navigate('Login');
    }, [logout, navigation]);

    const toggleUserMenu = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsUserMenuOpen(!isUserMenuOpen);
    };

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[tw`flex-row justify-between items-center px-4 pt-6 pb-4 border-b h-20`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                {/* Logo Section */}
                <View style={tw`flex-row items-center gap-2.5`}>
                    <View style={tw`bg-emerald-600 p-1.5 rounded-lg`}>
                        <Leaf size={24} color="#FFF" />
                    </View>
                    <View>
                        <Text style={[tw`text-xl font-black leading-6`, { color: colors.text }]}>
                            Krish<Text style={tw`text-emerald-600`}>Yantra</Text>
                        </Text>
                        <Text style={[tw`text-[10px] font-bold text-slate-400 uppercase`, { letterSpacing: 1.5 }]}>{t.aiPoweredFarming || "AI-Powered Farming"}</Text>
                    </View>
                </View>

                {/* Right Actions */}
                <View style={tw`flex-row items-center gap-3`}>
                    <TouchableOpacity
                        onPress={() => setIsMenuOpen(true)}
                        style={[tw`p-2 rounded-lg`, { backgroundColor: colors.inputBg }]}
                    >
                        <Menu size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Side Menu Modal */}
            <Modal
                visible={isMenuOpen}
                transparent={true}
                animationType="fade"
                statusBarTranslucent={true}
                onRequestClose={() => setIsMenuOpen(false)}
            >
                <View style={tw`w-full h-full bg-slate-900/40 flex-row justify-end`}>
                    <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
                        <View style={tw`absolute inset-0`} />
                    </TouchableWithoutFeedback>

                    <View style={[tw`w-[85%] h-full px-5 pt-12 pb-3 rounded-l-[30px] shadow-2xl elevation-10`, { backgroundColor: colors.surface }]}>
                        <View style={tw`flex-1`}>
                            <View style={tw`flex-row justify-between items-center mb-2`}>
                                <Text style={[tw`text-2xl font-extrabold`, { letterSpacing: -1, color: colors.text }]}>{translations?.common?.menu || "Menu"}</Text>
                                <TouchableOpacity onPress={() => setIsMenuOpen(false)} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}>
                                    <X size={24} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView contentContainerStyle={tw`pb-1 gap-0.5`} showsVerticalScrollIndicator={false}>
                                {user ? (
                                    <View style={[tw`rounded-2xl overflow-hidden border mt-0 mb-0.5 shadow-sm elevation-1`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                        <View style={[tw`flex-row items-center justify-between p-1.5`, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                                            <View style={tw`flex-row items-center gap-3`}>
                                                <View style={[tw`w-9 h-9 rounded-full bg-emerald-500 items-center justify-center border-2 border-white shadow-sm elevation-1`, user.photo && user.photo !== 'no-photo.jpg' ? { backgroundColor: 'transparent', borderWidth: 0 } : {}]}>
                                                    {user.photo && user.photo !== 'no-photo.jpg' ? (
                                                        <Image
                                                            source={{ uri: user.photo }}
                                                            style={tw`w-full h-full rounded-full`}
                                                            resizeMode="cover"
                                                        />
                                                    ) : (
                                                        <Text style={tw`text-white text-lg font-bold`}>
                                                            {user.name?.charAt(0).toUpperCase()}
                                                        </Text>
                                                    )}
                                                </View>
                                                <View style={tw`flex-1`}>
                                                    <Text style={[tw`text-[15px] font-bold`, { color: colors.text }]} numberOfLines={1}>{user.name}</Text>
                                                    <Text style={[tw`text-xs font-medium capitalize`, { color: colors.textSecondary }]}>{user.role}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                ) : (
                                    <TouchableOpacity style={tw`flex-row items-center justify-center gap-2 p-4 rounded-2xl bg-emerald-600 mb-4 shadow-lg elevation-4`} onPress={() => handleNavigate('Login')}>
                                        <LogIn size={20} color="#FFF" />
                                        <Text style={tw`text-white font-bold text-base`}>{translations?.nav?.loginSignup || 'Login / Sign Up'}</Text>
                                    </TouchableOpacity>
                                )}


                                {/* NEW LINKS ABOVE CROP ADVISOR */}
                                {user && (
                                    <>
                                        <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('ProfileTab')}>
                                            <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                                                <User size={20} color="#059669" />
                                            </View>
                                            <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.profile || 'My Profile'}</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('History')}>
                                            <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                                                <History size={20} color="#8B5CF6" />
                                            </View>
                                            <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.myActivity || 'My Activity'}</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('MyPlots')}>
                                            <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                                                <MapPin size={20} color="#3B82F6" />
                                            </View>
                                            <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.myPlots || 'My Plots'}</Text>
                                        </TouchableOpacity>

                                    </>
                                )}

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={toggleTheme}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#334155' : '#FBBF2420' }]}>
                                        {isDark ? <Sun size={20} color="#FBBF24" /> : <Moon size={20} color="#64748B" />}
                                    </View>
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{isDark ? (translations?.nav?.lightMode || 'Light Mode') : (translations?.nav?.darkMode || 'Dark Mode')}</Text>
                                    </View>
                                    <View style={[tw`w-8 h-4 rounded-full p-0.5 justify-center`, { backgroundColor: isDark ? '#059669' : '#CBD5E1' }]}>
                                        <View style={[tw`w-3 h-3 rounded-full bg-white`, isDark ? tw`self-end` : tw`self-start` ]} />
                                    </View>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={toggleLanguage}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: colors.inputBg }]}>
                                        <Globe size={20} color={colors.primary} />
                                    </View>
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.lang || "App Language"}</Text>
                                    </View>
                                    <View style={[tw`px-2 py-1 rounded-lg`, { backgroundColor: colors.primaryLight }]}>
                                        <Text style={[tw`text-[10px] font-black uppercase`, { color: colors.primary }]}>{language === 'en' ? 'EN' : 'HI'}</Text>
                                    </View>
                                </TouchableOpacity>


                                {/* MAIN FEATURES LIST */}
                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('CropAdvisorTab')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                                        <Sprout size={20} color="#10B981" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{t.cards?.planning?.title || "Crop Advisor"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('YieldPredictorTab')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#1E3A8A' : '#EFF6FF' }]}>
                                        <TrendingUp size={20} color="#3B82F6" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{t.predictYield || "Yield Predictor"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('DiseaseDetection')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2' }]}>
                                        <Microscope size={20} color="#DC2626" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{t.cards?.disease?.title || "Disease Detection"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('FertilizerPrediction')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#2E1065' : '#F5F3FF' }]}>
                                        <FlaskConical size={20} color="#8B5CF6" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.fertilizerPrediction || "Fertilizer Prediction"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('PrecisionFarming')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                                        <Droplets size={20} color="#10B981" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.precisionFarming || "Precision Farming"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('MarketInsights')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                                        <Globe size={20} color="#6366F1" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.marketInsights || "Market Insights"}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('Analytics')}>
                                    <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#312E81' : '#EEF2FF' }]}>
                                        <BarChart3 size={20} color="#6366F1" />
                                    </View>
                                    <Text style={[tw`text-[15px] font-semibold`, { color: colors.text }]}>{translations?.nav?.analytics || "Analytics & Insights"}</Text>
                                </TouchableOpacity>
                            </ScrollView>

                            {/* LOGOUT AT THE BOTTOM */}
                            {user && (
                                <View style={[tw`px-4 pb-1 pt-1 border-t mt-0.5`, { borderTopColor: colors.border }]}>
                                    <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5`} onPress={handleLogout}>
                                        <View style={[tw`w-8 h-8 items-center justify-center rounded-lg`, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                                            <LogOut size={20} color="#EF4444" />
                                        </View>
                                        <Text style={tw`text-[15px] font-semibold text-red-500`}>{translations?.nav?.logout || 'Logout'}</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Dashboard Content */}
            <ScrollView 
                contentContainerStyle={tw`p-4 pb-10`}
                directionalLockEnabled={true}
                alwaysBounceVertical={false}
            >
                <View style={tw`mb-10`}>
                    {user && (
                        <View style={[tw`flex-row items-center self-start py-2 px-4 rounded-full border mb-6 gap-2`, { backgroundColor: isDark ? colors.inputBg : '#F0FDF4', borderColor: isDark ? colors.border : '#BBF7D0' }]}>
                            <View style={tw`w-2 h-2 bg-emerald-500 rounded-full`} />
                            <Text style={[tw`text-[13px] font-extrabold`, { color: isDark ? colors.primary : '#065F46' }]}>
                                {translations?.nav?.welcome || 'Welcome'}, {user.name?.split(' ')[0]}!
                            </Text>
                        </View>
                    )}

                    <View style={tw`mb-6`}>
                        <Text style={[tw`text-[34px] font-black leading-[40px]`, { letterSpacing: -1.5, color: colors.text }]}>{t.empowering || "Empowering Your Farm"}</Text>
                        <Text style={[tw`text-[34px] font-black leading-[40px]`, { letterSpacing: -1.5, color: colors.text }]}>{t.with || "with"}</Text>
                        <Text style={[tw`text-[42px] font-black leading-[48px] text-[#059669]`, { letterSpacing: -2 }]}>KrishYantra</Text>
                    </View>

                    <Text style={[tw`text-[17px] font-medium leading-6`, { letterSpacing: -0.2, color: colors.textSecondary }]}>
                        Unlock the potential of your land with AI-driven{'\n'}insights.
                    </Text>
                </View>

                {/* Hero Section with Background Image (Weather & Alerts Only) */}
                <View style={tw`mb-8 rounded-[40px] overflow-hidden shadow-2xl elevation-8`}>
                    <Image 
                        source={heroBg} 
                        style={[tw`absolute inset-0 w-full h-full`, { opacity: 0.95 }]} 
                        resizeMode="cover"
                    />
                    <View style={tw`absolute inset-0 bg-emerald-900/10`} />
                    
                    <View style={tw`p-6`}>
                        <WeatherWidget />

                        {alerts.length > 0 && (
                            <View style={[tw`p-[15px] rounded-[32px] border mb-2 shadow-lg elevation-3 overflow-hidden`, { backgroundColor: 'rgba(255, 255, 255, 0.5)', borderColor: 'rgba(255,255,255,0.6)' }]}>
                                <View style={tw`flex-row justify-between items-center mb-3`}>
                                    <View style={tw`flex-row items-center gap-3`}>
                                        <View style={[tw`p-2.5 rounded-2xl bg-emerald-100/50 border border-emerald-200/50`]}>
                                            <Bell size={18} color="#065F46" />
                                        </View>
                                        <View>
                                            <View style={tw`flex-row items-center gap-2`}>
                                                <Text style={[tw`text-sm font-black text-slate-800`, { letterSpacing: -0.5 }]}>Recent alerts</Text>
                                                <View style={tw`w-1.5 h-1.5 bg-red-500 rounded-full`} />
                                            </View>
                                            <Text style={[tw`text-[10px] font-bold uppercase tracking-tighter text-slate-600`]}>
                                                Last updated: {alerts.length > 0 ? new Date(Math.max(...alerts.map(a => new Date(a.createdAt)))).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '---'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                <View style={tw`h-[175px]`}> 
                                    {alerts.length <= 2 ? (
                                        alerts.map((item, idx) => (
                                            <View key={item._id} style={[tw`p-2.5 rounded-2xl mb-2 border border-white/50 shadow-sm flex-row gap-3`, { backgroundColor: 'rgba(255, 255, 255, 0.7)' }]}>
                                                <View style={[tw`justify-center items-center pr-3 border-r border-emerald-100`]}>
                                                    <Text style={[tw`text-[10px] font-black italic`, { color: '#10B981' }]}>Live</Text>
                                                    <Text style={[tw`text-[11px] font-bold`, { color: '#64748B' }]}>
                                                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                    </Text>
                                                </View>
                                                <View style={tw`flex-1`}>
                                                    <Text numberOfLines={1} style={[tw`text-[13px] font-bold mb-0.5 text-slate-800`]}>{item.title}</Text>
                                                    <Text numberOfLines={2} style={[tw`text-[11px] font-medium leading-4 text-slate-600`]}>{item.message}</Text>
                                                </View>
                                            </View>
                                        ))
                                    ) : (
                                        <View>
                                            {[0, 1].map(offset => {
                                                const alertIdx = (activeAlertIndex + offset) % alerts.length;
                                                const item = alerts[alertIdx];
                                                if (!item) return null;
                                                return (
                                                    <View key={item._id} style={[tw`p-2.5 rounded-2xl mb-2 border border-white/50 shadow-sm flex-row gap-3`, { backgroundColor: 'rgba(255, 255, 255, 0.7)' }]}>
                                                        <View style={[tw`justify-center items-center pr-3 border-r border-emerald-100`]}>
                                                            <Text style={[tw`text-[10px] font-black italic`, { color: '#10B981' }]}>Live</Text>
                                                            <Text style={[tw`text-[11px] font-bold`, { color: '#64748B' }]}>
                                                                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                            </Text>
                                                        </View>
                                                        <View style={tw`flex-1`}>
                                                            <Text numberOfLines={1} style={[tw`text-[13px] font-bold mb-0.5 text-slate-800`]}>{item.title}</Text>
                                                            <Text numberOfLines={2} style={[tw`text-[11px] font-medium leading-4 text-slate-600`]}>{item.message}</Text>
                                                        </View>
                                                    </View>
                                                );
                                            })}
                                        </View>
                                    )}
                                </View>
                            </View>
                        )}
                    </View>
                </View>

                    <View style={tw`gap-3 mb-2`}>
                        <TouchableOpacity 
                            style={[tw`flex-row items-center p-4 rounded-2xl shadow-lg elevation-4`, { backgroundColor: '#059669' }]}
                            onPress={() => handleNavigate('YieldPredictorTab')}
                            activeOpacity={0.85}
                        >
                            <View style={[tw`w-12 h-12 rounded-xl items-center justify-center mr-4`, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                <TrendingUp size={24} color="#FFF" />
                            </View>
                            <View style={tw`flex-1`}>
                                <Text style={[tw`text-white font-black text-base`, { letterSpacing: -0.5 }]}>{t.predictYield || "Predict Yield"}</Text>
                                <Text style={tw`text-emerald-100 text-xs font-semibold mt-0.5`}>{t.cropForecasting || "AI-powered crop forecasting"}</Text>
                            </View>
                            <ArrowRight size={20} color="rgba(255,255,255,0.6)" />
                        </TouchableOpacity>

                        {user?.role === 'farmer' && (
                            <TouchableOpacity 
                                style={[tw`flex-row items-center p-4 rounded-2xl border shadow-sm elevation-1`, { backgroundColor: colors.surface, borderColor: isDark ? colors.border : '#D1FAE5' }]}
                                onPress={() => setIsAgronomistModalOpen(true)}
                                activeOpacity={0.85}
                            >
                                <View style={[tw`w-12 h-12 rounded-xl items-center justify-center mr-4`, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                                    <UserPlus size={24} color="#059669" />
                                </View>
                                <View style={tw`flex-1`}>
                                    <Text style={[tw`text-base font-black`, { letterSpacing: -0.5, color: colors.text }]}>{t.joinAgronomist || "Join as Agronomist"}</Text>
                                    <Text style={[tw`text-xs font-semibold mt-0.5`, { color: colors.textSecondary }]}>{t.joinAgronomistDesc || "Help farmers with expert advice"}</Text>
                                </View>
                                <ArrowRight size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                        )}
                    </View>


                {/* Comprehensive Weather Dashboard */}
                <WeatherDashboard />

                <View style={tw`flex-row flex-wrap justify-between mb-8`}>
                    <FeatureCard
                        title={translations?.nav?.myPlots || "My Farm Plots"}
                        desc={translations?.dashboard?.cards?.myPlotsDesc || "Manage fields & soil"}
                        icon={<MapPin size={24} color="#059669" />}
                        bgColor={isDark ? '#064E3B' : '#D1FAE5'}
                        onPress={() => handleNavigate('MyPlots')}
                    />
                    <FeatureCard
                        title={t.cards?.iot?.title || "IoT"}
                        desc={t.cards?.iot?.desc || "Sensors"}
                        icon={<Droplets size={24} color="#3B82F6" />}
                        bgColor={isDark ? '#1E3A8A' : '#EFF6FF'}
                        onPress={() => handleNavigate('PrecisionFarming')}
                    />
                    <FeatureCard
                        title={t.cards?.disease?.title || "Disease"}
                        desc={t.cards?.disease?.desc || "Detection"}
                        icon={<Sprout size={24} color="#DC2626" />}
                        bgColor={isDark ? '#450A0A' : '#FEF2F2'}
                        onPress={() => handleNavigate('DiseaseDetection')}
                    />
                    <FeatureCard
                        title={t.cards?.planning?.title || "Planning"}
                        desc={t.cards?.planning?.desc || "Crop Advisor"}
                        icon={<Sprout size={24} color="#10B981" />}
                        bgColor={isDark ? '#064E3B' : '#ECFDF5'}
                        onPress={() => handleNavigate('CropAdvisorTab')}
                    />
                    <FeatureCard
                        title={t.cards?.market?.title || "Market"}
                        desc={t.cards?.market?.desc || "Insights"}
                        icon={<Globe size={24} color="#6366F1" />}
                        bgColor={isDark ? '#312E81' : '#EEF2FF'}
                        onPress={() => handleNavigate('MarketInsights')}
                    />
                    <FeatureCard
                        title={translations?.nav?.analytics || "Analytics"}
                        desc={translations?.dashboard?.cards?.analyticsDesc || "Charts & Insights"}
                        icon={<BarChart3 size={24} color="#8B5CF6" />}
                        bgColor={isDark ? '#2E1065' : '#F5F3FF'}
                        onPress={() => handleNavigate('Analytics')}
                    />
                </View>

                {/* Sustainability & Mission Card (Web-Inspired) */}
                <View style={[tw`p-7 rounded-[40px] border mb-10 shadow-2xl elevation-8 relative overflow-hidden`, { backgroundColor: '#1E293B', borderColor: '#334155' }]}>
                    {/* Background Blur Effect */}
                    <View style={tw`absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-20 -mt-20`} />
                    
                    <View style={tw`relative z-10`}>
                        <View style={tw`flex-row items-center gap-5 mb-8`}>
                            <View style={[tw`w-16 h-16 bg-emerald-600 rounded-3xl items-center justify-center shadow-xl shadow-emerald-950/50`, { transform: [{ rotate: '-6deg' }] }]}>
                                <Globe size={32} color="#FFF" />
                            </View>
                            <View style={tw`flex-1`}>
                                <Text style={[tw`text-emerald-500 text-[10px] font-black uppercase mb-1`, { letterSpacing: 2 }]}>{translations?.mission?.title || "Global Mission"}</Text>
                                <Text style={tw`text-2xl font-black text-white leading-7`}>
                                    {translations?.mission?.subtitle?.replace('{sustainable}', '') || "Pioneering "}
                                    <Text style={tw`text-emerald-400`}>{translations?.mission?.sustainable || "Sustainable"}</Text> 
                                    {translations?.mission?.subtitle?.split('{sustainable}')[1] || " Agriculture"}
                                </Text>
                            </View>
                        </View>

                        <Text style={tw`text-[15px] font-bold leading-6 mb-8 text-slate-400`}>
                            {translations?.mission?.description
                                ?.replace('{krishyantra}', translations?.mission?.krishyantra || "KrishYantra")
                                ?.replace('{foodSecurity}', translations?.mission?.foodSecurity || "food security")
                                ?.replace('{sustainabilityChallenges}', translations?.mission?.sustainabilityChallenges || "sustainability challenges") || 
                                "The KrishYantra system represents a major leap toward a future where technology and agriculture coexist harmoniously."
                            }
                        </Text>

                        {/* Strategic Pillars */}
                        <View style={tw`gap-4`}>
                            <View style={[tw`p-5 rounded-3xl border`, { backgroundColor: 'rgba(30, 41, 59, 0.5)', borderColor: 'rgba(51, 65, 85, 0.5)' }]}>
                                <View style={tw`flex-row gap-4 items-center`}>
                                    <View style={tw`w-10 h-10 bg-emerald-500/20 rounded-xl items-center justify-center`}>
                                        <Globe size={18} color="#10B981" />
                                    </View>
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`text-sm font-black text-white uppercase mb-0.5`, { letterSpacing: -0.5 }]}>{translations?.mission?.pillars?.transparency?.title || "Transparency"}</Text>
                                        <Text style={tw`text-[11px] font-bold text-slate-400 leading-4`}>{translations?.mission?.pillars?.transparency?.desc || "Verified data & AI audibility."}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={[tw`p-5 rounded-3xl border`, { backgroundColor: 'rgba(30, 41, 59, 0.5)', borderColor: 'rgba(51, 65, 85, 0.5)' }]}>
                                <View style={tw`flex-row gap-4 items-center`}>
                                    <View style={tw`w-10 h-10 bg-blue-500/20 rounded-xl items-center justify-center`}>
                                        <Droplets size={18} color="#3B82F6" />
                                    </View>
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`text-sm font-black text-white uppercase mb-0.5`, { letterSpacing: -0.5 }]}>{translations?.mission?.pillars?.monitoring?.title || "Monitoring"}</Text>
                                        <Text style={tw`text-[11px] font-bold text-slate-400 leading-4`}>{translations?.mission?.pillars?.monitoring?.desc || "24/7 satellite-derived soil health."}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={[tw`p-5 rounded-3xl border`, { backgroundColor: 'rgba(30, 41, 59, 0.5)', borderColor: 'rgba(51, 65, 85, 0.5)' }]}>
                                <View style={tw`flex-row gap-4 items-center`}>
                                    <View style={tw`w-10 h-10 bg-violet-500/20 rounded-xl items-center justify-center`}>
                                        <BarChart3 size={18} color="#8B5CF6" />
                                    </View>
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`text-sm font-black text-white uppercase mb-0.5`, { letterSpacing: -0.5 }]}>{translations?.mission?.pillars?.planning?.title || "Strategic Planning"}</Text>
                                        <Text style={tw`text-[11px] font-bold text-slate-400 leading-4`}>{translations?.mission?.pillars?.planning?.desc || "Predictive irrigation & rotation."}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={tw`mt-6 mb-4 items-center px-6`}>
                    <View style={tw`flex-row flex-wrap justify-center items-center gap-y-2 gap-x-4 mb-4`}>
                        <TouchableOpacity onPress={() => navigation.navigate('PrivacyPolicy')}>
                            <Text style={[tw`text-[11px] font-black uppercase`, { letterSpacing: -0.5, color: colors.textSecondary }]}>{translations?.legal?.privacy || "Privacy"}</Text>
                        </TouchableOpacity>
                        <View style={[tw`w-1 h-1 rounded-full`, { backgroundColor: colors.border }]} />
                        <TouchableOpacity onPress={() => navigation.navigate('TermsOfService')}>
                            <Text style={[tw`text-[11px] font-black uppercase`, { letterSpacing: -0.5, color: colors.textSecondary }]}>{translations?.legal?.terms || "Terms"}</Text>
                        </TouchableOpacity>
                        <View style={[tw`w-1 h-1 rounded-full`, { backgroundColor: colors.border }]} />
                        <TouchableOpacity onPress={() => navigation.navigate('DataSafety')}>
                            <Text style={[tw`text-[11px] font-black uppercase`, { letterSpacing: -0.5, color: colors.textSecondary }]}>{translations?.legal?.dataSafety || "Data Safety"}</Text>
                        </TouchableOpacity>
                        <View style={[tw`w-1 h-1 rounded-full`, { backgroundColor: colors.border }]} />
                        <TouchableOpacity onPress={() => navigation.navigate('TargetAudience')}>
                            <Text style={[tw`text-[11px] font-black uppercase`, { letterSpacing: -0.5, color: colors.textSecondary }]}>{translations?.legal?.targetAudience || "Target Audience"}</Text>
                        </TouchableOpacity>
                        <View style={[tw`w-1 h-1 rounded-full`, { backgroundColor: colors.border }]} />
                        <TouchableOpacity onPress={() => navigation.navigate('FAQ')}>
                            <Text style={[tw`text-[11px] font-black uppercase`, { letterSpacing: -0.5, color: colors.textSecondary }]}>{translations?.legal?.faq || "FAQ"}</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={[tw`text-[10px] font-black text-slate-400`, { letterSpacing: 1.5 }]}>© {new Date().getFullYear()} KrishYantra. {translations?.mission?.allRightsReserved || "All rights reserved"}</Text>
                </View>
            </ScrollView>

            <TouchableOpacity
                style={tw`absolute bottom-6 right-6 w-16 h-16 bg-emerald-600 rounded-3xl items-center justify-center shadow-xl shadow-emerald-500/50 elevation-8`}
                onPress={() => navigation.navigate('Chat')}
                activeOpacity={0.8}
            >
                <MessageSquare size={28} color="#FFF" />
            </TouchableOpacity>

            {user?.role === 'admin' && (
                <TouchableOpacity onPress={() => navigation.navigate('Admin')} style={tw`bg-red-600 p-3 flex-row justify-center items-center gap-2`}>
                    <Text style={tw`text-white font-bold text-sm`}>{translations?.mission?.adminBtn || "Go to Admin Dashboard"}</Text>
                    <ArrowRight size={16} color="#fff" />
                </TouchableOpacity>
            )}
            {user?.role === 'agronomist' && (
                <TouchableOpacity onPress={() => navigation.navigate('Agronomist')} style={tw`bg-violet-600 p-3 flex-row justify-center items-center gap-2`}>
                    <Text style={tw`text-white font-bold text-sm`}>{translations?.mission?.agronomistBtn || "Go to Agronomist Portal"}</Text>
                    <ArrowRight size={16} color="#fff" />
                </TouchableOpacity>
            )}

            <JoinAgronomistModal 
                isOpen={isAgronomistModalOpen} 
                onClose={() => setIsAgronomistModalOpen(false)} 
            />
        </SafeAreaView>
    );
};


export default DashboardScreen;
