import React, { useContext, useCallback, useState, useEffect } from 'react';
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
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthContext from '../features/auth/context/AuthContext';
import { LogOut, LogIn, TrendingUp, Droplets, Sprout, Globe, ArrowRight, History, MessageSquare, Menu, X, Microscope, FlaskConical, BarChart3, User, Bell, UserPlus, ChevronDown, ChevronUp, Leaf, MapPin, Sun, Moon } from 'lucide-react-native';
import WeatherWidget from '../components/WeatherWidget';
import WeatherDashboard from '../components/WeatherDashboard';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import JoinAgronomistModal from '../components/JoinAgronomistModal';
import tw from 'twrnc';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
}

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
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isAgronomistModalOpen, setIsAgronomistModalOpen] = useState(false);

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
                    <View style={tw`bg-emerald-600 p-1.5 rounded-lg rotate-12`}>
                        <Leaf size={24} color="#FFF" />
                    </View>
                    <View>
                        <Text style={[tw`text-xl font-black leading-6`, { color: colors.text }]}>
                            Krish<Text style={tw`text-emerald-600`}>Yantra</Text>
                        </Text>
                        <Text style={tw`text-[10px] font-bold text-slate-400 uppercase tracking-widest`}>AI-Powered Farming</Text>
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
                onRequestClose={() => setIsMenuOpen(false)}
            >
                <View style={tw`w-full h-full bg-slate-900/40 flex-row justify-end`}>
                    <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
                        <View style={tw`absolute inset-0`} />
                    </TouchableWithoutFeedback>

                    <View style={[tw`w-[85%] h-full px-5 py-3 rounded-l-[30px] shadow-2xl elevation-10`, { backgroundColor: colors.surface }]}>
                        <View style={tw`flex-1`}>
                            <View style={tw`flex-row justify-between items-center mb-2 pt-1`}>
                                <Text style={[tw`text-2xl font-extrabold tracking-tighter`, { color: colors.text }]}>Menu</Text>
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
                                    </>
                                )}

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

                                <TouchableOpacity style={tw`flex-row items-center gap-3 py-1.5 px-2 rounded-xl`} onPress={() => handleNavigate('PrecisionFarming')}>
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
            <ScrollView contentContainerStyle={tw`p-6 pb-25`}>
                <View style={tw`mb-8`}>
                    {user && (
                        <View style={[tw`flex-row items-center self-start py-1.5 px-3 rounded-full border mb-4 gap-2`, { backgroundColor: isDark ? 'rgba(5, 150, 105, 0.2)' : '#ECFDF5', borderColor: isDark ? '#059669' : '#D1FAE5' }]}>
                            <View style={tw`w-2 h-2 justify-center items-center`}>
                                <View style={tw`absolute w-3 h-3 bg-emerald-500 rounded-full opacity-50`} />
                                <View style={tw`w-2 h-2 bg-emerald-500 rounded-full`} />
                            </View>
                            <Text style={[tw`text-[13px] font-bold`, { color: isDark ? '#A7F3D0' : '#047857' }]}>
                                {translations?.nav?.welcome || 'Welcome'}, {user.name?.split(' ')[0]}!
                            </Text>
                        </View>
                    )}

                    <View style={tw`mb-6`}>
                        <Text style={[tw`text-4xl font-black leading-[44px] tracking-tighter`, { color: colors.text }]}>{t.heroTitleMain || "Empowering Your Farm with"}</Text>
                        <Text style={tw`text-4xl font-black text-emerald-600 leading-[44px] tracking-tighter shadow-sm`}>KrishYantra</Text>
                    </View>
                    <Text style={[tw`text-base font-semibold leading-6 mb-8`, { color: colors.textSecondary }]}>
                        {t.heroDesc || "Unlock the potential of your land with AI-driven insights."}
                    </Text>

                    <WeatherWidget />

                    <View style={[tw`p-5 rounded-3xl border mb-8 border-dashed shadow-sm elevation-1 overflow-hidden`, { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.6)', borderColor: colors.border }]}>
                        <View style={tw`flex-row items-center gap-3 mb-4`}>
                            <View style={[tw`p-2 rounded-lg`, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEF2F2' }]}>
                                <Bell size={16} color="#EF4444" />
                            </View>
                            <Text style={[tw`text-base font-extrabold tracking-tight`, { color: colors.text }]}>Recent Alerts</Text>
                        </View>
                        <View style={[tw`p-4 rounded-2xl mb-2.5 border border-transparent shadow-sm`, { backgroundColor: colors.surface }]}>
                            <Text style={[tw`text-sm font-medium leading-5`, { color: colors.textSecondary }]}>⚠️ Heavy rainfall predicted tomorrow. Secure irrigation.</Text>
                        </View>
                        <View style={[tw`p-4 rounded-2xl mb-2.5 border border-transparent shadow-sm`, { backgroundColor: colors.surface }]}>
                            <Text style={[tw`text-sm font-medium leading-5`, { color: colors.textSecondary }]}>🌱 Optimal sowing window for Wheat opens next week.</Text>
                        </View>
                    </View>

                    <View style={tw`flex-row gap-4 mb-2 justify-center`}>
                        <TouchableOpacity style={tw`flex-1 h-16 bg-emerald-600 rounded-2xl flex-row justify-center items-center shadow-lg elevation-4`} onPress={() => handleNavigate('YieldPredictorTab')}>
                            <Text style={tw`text-white font-black text-base`}>{t.predictYield || "Predict Yield"}</Text>
                            <TrendingUp size={20} color="#fff" style={tw`ml-2`} />
                        </TouchableOpacity>

                        {user?.role === 'farmer' && (
                            <TouchableOpacity 
                                style={[tw`flex-1 h-16 rounded-2xl flex-row justify-center items-center border border-emerald-200/50 shadow-sm elevation-1`, { backgroundColor: colors.surface, borderColor: isDark ? colors.border : '#A7F3D0' }]}
                                onPress={() => {
                                    setIsAgronomistModalOpen(true);
                                }}
                            >
                                <Text style={[tw`text-base font-black`, { color: colors.primary }]}>Join as Agronomist</Text>
                                <UserPlus size={20} color={colors.primary} style={tw`ml-2`} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>


                {/* Comprehensive Weather Dashboard */}
                <WeatherDashboard />

                <View style={tw`flex-row flex-wrap justify-between mb-8`}>
                    <FeatureCard
                        title="My Farm Plots"
                        desc="Manage fields & soil"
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
                        title="Analytics"
                        desc="Charts & Insights"
                        icon={<BarChart3 size={24} color="#8B5CF6" />}
                        bgColor={isDark ? '#2E1065' : '#F5F3FF'}
                        onPress={() => handleNavigate('Analytics')}
                    />
                </View>

                {/* Sustainability & Food Security Card */}
                <View style={[tw`p-6 rounded-[32px] border mb-8 shadow-sm elevation-1 overflow-hidden`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={tw`flex-row items-center gap-3 mb-4`}>
                        <View style={tw`w-12 h-12 bg-emerald-600 rounded-2xl items-center justify-center rotate-6 shadow-sm shadow-emerald-500/50`}>
                            <Globe size={24} color="#FFF" />
                        </View>
                        <Text style={[tw`text-xs font-black uppercase tracking-widest`, { color: colors.textSecondary }]}>{translations?.mission?.title || "Our Global Mission"}</Text>
                    </View>
                    <Text style={[tw`text-base font-medium leading-6 mb-6`, { color: colors.text }]}>
                        {translations?.mission?.description || "The KrishYantra system represents a major leap toward a future where technology and agriculture coexist harmoniously..."}
                    </Text>
                    <View style={tw`mb-6`}>
                        <View style={[tw`flex-row items-center gap-1.5 py-1 px-3 rounded-full border border-emerald-100/50 self-start`, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5', borderColor: isDark ? '#059669' : '#D1FAE5' }]}>
                            <Leaf size={14} color="#059669" />
                            <Text style={tw`text-[10px] font-black uppercase tracking-tighter text-emerald-600`}>{translations?.mission?.badge || "Eco-Friendly AI"}</Text>
                        </View>
                    </View>

                    {/* Strategic Pillars for Mobile */}
                    <View style={tw`mt-8 gap-6`}>
                        <View style={tw`flex-row gap-4 items-start`}>
                            <View style={[tw`w-10 h-10 rounded-xl items-center justify-center shadow-sm elevation-1`, { backgroundColor: isDark ? '#064E3B' : 'rgba(16, 185, 129, 0.1)' }]}>
                                <Globe size={18} color="#10B981" />
                            </View>
                            <View style={tw`flex-1`}>
                                <Text style={[tw`text-sm font-black mb-0.5 tracking-tight`, { color: colors.text }]}>{translations?.mission?.pillars?.transparency?.title || "Transparency"}</Text>
                                <Text style={[tw`text-[11px] font-bold leading-4`, { color: colors.textSecondary }]}>{translations?.mission?.pillars?.transparency?.desc || "Verified data & AI audibility."}</Text>
                            </View>
                        </View>

                        <View style={tw`flex-row gap-4 items-start`}>
                            <View style={[tw`w-10 h-10 rounded-xl items-center justify-center shadow-sm elevation-1`, { backgroundColor: isDark ? '#172554' : 'rgba(59, 130, 246, 0.1)' }]}>
                                <Droplets size={18} color="#3B82F6" />
                            </View>
                            <View style={tw`flex-1`}>
                                <Text style={[tw`text-sm font-black mb-0.5 tracking-tight`, { color: colors.text }]}>{translations?.mission?.pillars?.monitoring?.title || "Monitoring"}</Text>
                                <Text style={[tw`text-[11px] font-bold leading-4`, { color: colors.textSecondary }]}>{translations?.mission?.pillars?.monitoring?.desc || "24/7 satellite-derived soil health."}</Text>
                            </View>
                        </View>

                        <View style={tw`flex-row gap-4 items-start`}>
                            <View style={[tw`w-10 h-10 rounded-xl items-center justify-center shadow-sm elevation-1`, { backgroundColor: isDark ? '#331D6D' : 'rgba(139, 92, 246, 0.1)' }]}>
                                <BarChart3 size={18} color="#8B5CF6" />
                            </View>
                            <View style={tw`flex-1`}>
                                <Text style={[tw`text-sm font-black mb-0.5 tracking-tight`, { color: colors.text }]}>{translations?.mission?.pillars?.planning?.title || "Strategic Planning"}</Text>
                                <Text style={[tw`text-[11px] font-bold leading-4`, { color: colors.textSecondary }]}>{translations?.mission?.pillars?.planning?.desc || "Predictive irrigation & rotation."}</Text>
                            </View>
                        </View>
                    </View>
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
