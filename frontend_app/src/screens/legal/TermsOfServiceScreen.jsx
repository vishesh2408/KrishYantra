import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Scale, ScrollText, ChevronLeft, RefreshCcw } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import { API_URL } from '../../config';
import tw from 'twrnc';

const TermsOfServiceScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/legal/terms_of_service`);
            if (res.data.success) {
                setContent(res.data.data);
            }
        } catch (err) {
            setError('Failed to load terms. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    const Section = ({ icon: Icon, title, body, color }) => (
        <View style={tw`mb-6`}>
            <View style={tw`flex-row items-center gap-3 mb-3`}>
                <View style={[tw`w-10 h-10 rounded-xl items-center justify-center`, { backgroundColor: isDark ? color + '20' : color + '10' }]}>
                    <Icon size={20} color={color} />
                </View>
                <Text style={[tw`text-xl font-black`, { letterSpacing: -0.5, color: colors.text }]}>{title}</Text>
            </View>
            <Text style={[tw`text-[16px] font-medium leading-7`, { color: colors.textSecondary }]}>
                {body}
            </Text>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center`, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[tw`mt-4 font-bold`, { color: colors.textSecondary }]}>Loading Framework...</Text>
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
                <View style={[tw`p-6 rounded-[40px] border mb-6 items-center overflow-hidden`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[tw`w-16 h-16 rounded-[28px] items-center justify-center mb-6`, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                        <Scale size={32} color={colors.text} />
                    </View>
                    <Text style={[tw`text-3xl font-black mb-2`, { color: colors.text }]}>{content.title}</Text>
                    <View style={[tw`px-4 py-1.5 rounded-full border mb-4`, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                        <Text style={[tw`text-[11px] font-black uppercase`, { letterSpacing: 2, color: colors.textSecondary }]}>Version {content.version}</Text>
                    </View>
                    {content.content?.introduction && (
                        <Text style={[tw`text-[14px] font-medium text-center px-4 leading-6`, { color: colors.textSecondary }]}>
                            {content.content.introduction}
                        </Text>
                    )}
                </View>

                {/* Dynamic Content */}
                {content.content?.sections?.map((section, idx) => (
                    <View key={idx} style={tw`mb-6`}>
                        <Section 
                            icon={ScrollText} 
                            title={section.title} 
                            body={section.body} 
                            color={idx % 2 === 0 ? '#10B981' : '#3B82F6'} 
                        />

                        {section.subsections && (
                            <View style={tw`mt-[-10px] mb-6 gap-3`}>
                                {section.subsections.map((sub, sidx) => (
                                    <View key={sidx} style={[tw`p-4 rounded-2xl border`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                        <Text style={[tw`font-black text-sm mb-1`, { color: colors.text }]}>{sub.title}</Text>
                                        <Text style={[tw`text-[13px] leading-5`, { color: colors.textSecondary }]}>{sub.content}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {(section.numberedList || section.list) && (
                            <View style={tw`mt-[-10px] mb-6 gap-3`}>
                                {(section.numberedList || section.list).map((item, lidx) => (
                                    <View key={lidx} style={[tw`flex-row items-center gap-4 p-4 rounded-2xl border`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                        <View style={[tw`w-8 h-8 rounded-lg items-center justify-center`, { backgroundColor: colors.text }]}>
                                            <Text style={[tw`font-black text-sm`, { color: colors.background }]}>{lidx + 1}</Text>
                                        </View>
                                        <Text style={[tw`flex-1 text-[13px] font-bold`, { color: colors.textSecondary }]}>{item}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                ))}

                {content.content?.footer && (
                    <View style={[tw`p-6 rounded-[32px] mb-4 border`, { backgroundColor: isDark ? '#1E293B30' : '#F8FAFC', borderColor: colors.border }]}>
                        <View style={tw`flex-row items-center gap-2 mb-2 justify-center`}>
                            <View style={tw`w-2 h-2 rounded-full bg-emerald-500`} />
                            <Text style={[tw`text-center text-[10px] font-black uppercase`, { letterSpacing: 3, color: colors.text }]}>
                                {content.content.footer.text}
                            </Text>
                        </View>
                        <Text style={[tw`text-center text-xs font-bold leading-5`, { color: colors.textSecondary }]}>
                            {content.content.footer.contact}
                        </Text>
                    </View>
                )}
                <View style={tw`mt-6 items-center`}>
                    <Text style={[tw`text-[10px] font-black text-slate-400`, { letterSpacing: 1 }]}>© {new Date().getFullYear()} KrishYantra. All rights reserved</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default TermsOfServiceScreen;

