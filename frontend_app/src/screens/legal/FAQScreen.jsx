import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, LayoutAnimation, Platform, UIManager, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronDown, ChevronUp, HelpCircle, MessageCircle, Sprout, Shield, Zap, RefreshCcw } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import { API_URL } from '../../config';
import tw from 'twrnc';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ICON_MAP = {
    'Sprout': Sprout,
    'Zap': Zap,
    'Shield': Shield,
    'HelpCircle': HelpCircle,
    'MessageCircle': MessageCircle
};

const FAQItem = ({ question, answer, icon: iconName, color }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { colors, isDark } = useTheme();
    const Icon = ICON_MAP[iconName] || HelpCircle;

    const toggle = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsOpen(!isOpen);
    };

    return (
        <TouchableOpacity 
            style={[tw`mb-4 rounded-3xl border overflow-hidden`, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={toggle}
            activeOpacity={0.9}
        >
            <View style={tw`flex-row items-center p-5`}>
                <View style={[tw`w-10 h-10 rounded-xl items-center justify-center mr-4`, { backgroundColor: isDark ? color + '20' : color + '10' }]}>
                    <Icon size={20} color={color} />
                </View>
                <Text style={[tw`flex-1 text-[15px] font-black`, { letterSpacing: -0.5, color: colors.text }]}>{question}</Text>
                {isOpen ? <ChevronUp size={20} color={colors.textSecondary} /> : <ChevronDown size={20} color={colors.textSecondary} />}
            </View>
            {isOpen && (
                <View style={[tw`px-5 pb-6 pt-0`]}>
                    <View style={[tw`h-px mb-4`, { backgroundColor: colors.border }]} />
                    <Text style={[tw`text-[14px] font-medium leading-6`, { color: colors.textSecondary }]}>{answer}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const FAQScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const { translations, language } = useLanguage();
    const commonT = translations?.common || {};
    const profileT = translations?.profile || {};
    
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContent = useCallback(async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/legal/faq?lang=${language}`);
            if (res.data.success) {
                setContent(res.data.data);
            }
        } catch (err) {
            setError(commonT.error || 'Failed to load FAQs. Please check your connection.');
        } finally {
            setLoading(false);
        }
    }, [language, commonT.error]);

    useEffect(() => {
        fetchContent();
    }, [fetchContent]);

    if (loading) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center`, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[tw`mt-4 font-bold`, { color: colors.textSecondary }]}>{commonT.loading || "Loading FAQs..."}</Text>
            </SafeAreaView>
        );
    }

    if (error || !content) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center px-10`, { backgroundColor: colors.background }]}>
                <Text style={[tw`text-center font-bold mb-6`, { color: colors.textSecondary }]}>{error}</Text>
                <TouchableOpacity onPress={fetchContent} style={[tw`flex-row items-center gap-2 p-4 rounded-2xl`, { backgroundColor: colors.primary }]}>
                    <RefreshCcw size={20} color="#FFF" />
                    <Text style={tw`text-white font-black`}>{commonT.retry || "Retry"}</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[tw`flex-row items-center px-4 py-4 border-b`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[tw`flex-1 text-center text-lg font-black mr-10`, { color: colors.text }]}>
                    {content.title?.split(' ')[0] || ''}{' '}
                    <Text style={tw`text-emerald-600`}>{content.title?.split(' ').slice(1).join(' ') || ''}</Text>
                </Text>
            </View>

            <ScrollView contentContainerStyle={tw`p-6 pb-12`} showsVerticalScrollIndicator={false}>
                <View style={tw`items-center mb-10 mt-4`}>
                    <View style={[tw`w-20 h-20 rounded-[28px] items-center justify-center mb-6`, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                        <HelpCircle size={40} color={colors.primary} />
                    </View>
                    <Text style={[tw`text-3xl font-black mb-2`, { color: colors.text }]}>{profileT.helpHeader || (language === 'hi' ? 'हम आपकी कैसे मदद कर सकते हैं?' : 'How can we help?')}</Text>
                    <Text style={[tw`text-base font-semibold text-center px-4`, { color: colors.textSecondary }]}>{profileT.foundInVersion || (language === 'hi' ? 'संस्करण' : 'Found in Version')} {content.version}</Text>
                </View>

                {content.content?.faqs?.map((faq, index) => (
                    <FAQItem key={index} {...faq} />
                ))}

                <View style={[tw`mt-6 p-6 rounded-[32px] items-center`, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                    <Text style={[tw`text-lg font-black mb-2`, { color: colors.text }]}>{profileT.stillQuestions || (language === 'hi' ? 'अभी भी प्रश्न हैं?' : 'Still have questions?')}</Text>
                    <Text style={[tw`text-sm font-medium text-center mb-6`, { color: colors.textSecondary }]}>{profileT.contactSupportDesc || "Our support team is always ready to help you with any issues."}</Text>
                    <TouchableOpacity 
                        style={[tw`bg-emerald-600 px-8 py-4 rounded-2xl shadow-lg elevation-4`]}
                        onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                    >
                        <Text style={tw`text-white font-black text-base`}>{profileT.contactSupport || "Email Support"}</Text>
                    </TouchableOpacity>
                </View>
                <View style={tw`mt-6 items-center`}>
                    <Text style={[tw`text-[10px] font-black text-slate-400`, { letterSpacing: 1 }]}>© {new Date().getFullYear()} {translations?.dashboard?.footer?.copyright || "KrishYantra. All rights reserved"}</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default FAQScreen;
