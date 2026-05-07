import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, Lock, Eye, Bell, Globe, UserCheck, ChevronLeft, Mail, RefreshCcw } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import { API_URL } from '../../config';
import tw from 'twrnc';

const PrivacyPolicyScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/legal/privacy_policy`);
            if (res.data.success) {
                setContent(res.data.data);
            }
        } catch (err) {
            setError('Failed to load policy content. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    const Section = ({ icon: Icon, title, children, bgColor }) => (
        <View style={tw`mb-6`}>
            <View style={tw`flex-row items-center gap-3 mb-4`}>
                <View style={[tw`w-10 h-10 rounded-xl items-center justify-center`, { backgroundColor: bgColor }]}>
                    <Icon size={20} color={isDark ? '#FFF' : colors.primary} />
                </View>
                <Text style={[tw`text-xl font-bold`, { letterSpacing: -0.5, color: colors.text }]}>{title}</Text>
            </View>
            {children}
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center`, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[tw`mt-4 font-bold`, { color: colors.textSecondary }]}>Loading Policy...</Text>
            </SafeAreaView>
        );
    }

    if (error || !content) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center px-10`, { backgroundColor: colors.background }]}>
                <Text style={[tw`text-center font-bold mb-6`, { color: colors.textSecondary }]}>{error}</Text>
                <TouchableOpacity onPress={fetchContent} style={[tw`flex-row items-center gap-2 p-4 rounded-2xl`, { backgroundColor: colors.primary }]}>
                    <RefreshCcw size={20} color="#FFF" />
                    <Text style={tw`text-white font-black`}>Retry</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[tw`flex-row items-center px-4 py-2 border-b`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[tw`flex-1 text-center text-lg font-black mr-10`, { color: colors.text }]}>
                    {content.title?.split(' ')[0] || ''}{' '}
                    <Text style={tw`text-emerald-600`}>{content.title?.split(' ').slice(1).join(' ') || ''}</Text>
                </Text>
            </View>

            <ScrollView contentContainerStyle={tw`p-4 pb-12`} showsVerticalScrollIndicator={false}>
                {/* Hero */}
                <View style={[tw`p-6 rounded-[32px] border mb-5 items-center relative overflow-hidden`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[tw`w-16 h-16 rounded-2xl items-center justify-center mb-4`, { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }]}>
                        <Shield size={32} color="#059669" />
                    </View>
                    <Text style={[tw`text-3xl font-black mb-1`, { color: colors.text }]}>{content.title}</Text>
                    <Text style={[tw`text-sm font-semibold mb-4`, { color: colors.textSecondary }]}>Version {content.version}</Text>
                    {content.content?.introduction && (
                        <Text style={[tw`text-[14px] font-medium text-center px-4 leading-6`, { color: colors.textSecondary }]}>
                            {content.content.introduction}
                        </Text>
                    )}
                </View>

                {/* Content from DB */}
                {content.content?.sections?.map((section, idx) => (
                    <Section 
                        key={idx}
                        icon={idx === 0 ? Globe : idx === 1 ? Lock : idx === 2 ? Eye : UserCheck} 
                        title={section.title} 
                        bgColor={idx === 0 ? (isDark ? '#1E3A8A' : '#EFF6FF') : idx === 1 ? (isDark ? '#064E3B' : '#ECFDF5') : (isDark ? '#92400E' : '#FFFBEB')}
                    >
                        <Text style={[tw`text-[15px] font-medium leading-6`, { color: colors.textSecondary }]}>
                            {section.body}
                        </Text>

                        {section.subsections && (
                            <View style={tw`mt-4 gap-4`}>
                                {section.subsections.map((sub, sidx) => (
                                    <View key={sidx} style={[tw`p-4 rounded-2xl border`, { backgroundColor: isDark ? colors.inputBg : '#F8FAFC', borderColor: colors.border }]}>
                                        <Text style={[tw`font-black text-sm mb-1`, { color: colors.text }]}>{sub.title}</Text>
                                        <Text style={[tw`text-xs leading-5`, { color: colors.textSecondary }]}>{sub.content}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {section.list && (
                            <View style={tw`mt-4 gap-3`}>
                                {section.list.map((item, lidx) => (
                                    <View key={lidx} style={[tw`flex-row items-start gap-3 p-4 rounded-2xl`, { backgroundColor: isDark ? '#064E3B' : '#F0FDF4' }]}>
                                        <View style={tw`w-2 h-2 rounded-full bg-emerald-500 mt-2`} />
                                        <Text style={[tw`flex-1 text-[13px] font-bold`, { color: isDark ? '#FFF' : '#065F46' }]}>{item}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </Section>
                ))}

                {content.content?.footer && (
                    <View style={tw`mt-4 pt-6 border-t border-slate-200`}>
                        <TouchableOpacity 
                            onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                            style={[tw`p-4 rounded-2xl items-center shadow-lg`, { backgroundColor: colors.text }]}
                        >
                            <Text style={[tw`font-black text-white text-base`, { color: colors.background }]}>
                                {content.content.footer.officer}
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity style={[tw`mt-3 p-4 rounded-2xl items-center border-2`, { borderColor: colors.border }]}>
                            <Text style={[tw`font-black`, { color: colors.textSecondary }]}>
                                {content.content.footer.settings}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={tw`mt-6 items-center`}>
                    <Text style={[tw`text-xs font-black`, { letterSpacing: 2, color: colors.textSecondary }]}>© {new Date().getFullYear()} KrishYantra. All rights reserved</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default PrivacyPolicyScreen;
