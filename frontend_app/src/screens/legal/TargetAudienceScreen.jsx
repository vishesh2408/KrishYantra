import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, ShieldAlert, HeartHandshake, CheckCircle2, ChevronLeft, Mail, RefreshCcw } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import { API_URL } from '../../config';
import tw from 'twrnc';

const TargetAudienceScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/legal/target_audience`);
            if (res.data.success) {
                setContent(res.data.data);
            }
        } catch (err) {
            setError('Failed to load target audience details.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    if (loading) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center`, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[tw`mt-4 font-bold`, { color: colors.textSecondary }]}>Loading Audience Data...</Text>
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
                <View style={[tw`p-6 rounded-[40px] border mb-5 items-center overflow-hidden`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[tw`w-16 h-16 rounded-[28px] items-center justify-center mb-6`, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                        <Users size={32} color={colors.primary} />
                    </View>
                    <Text style={[tw`text-[28px] font-black mb-1`, { color: colors.text }]}>{content.title}</Text>
                    <Text style={[tw`text-xs font-black uppercase`, { letterSpacing: 2, color: colors.textSecondary }]}>Version {content.version}</Text>
                </View>

                {content.content?.introduction && (
                    <View style={[tw`p-4 rounded-2xl border-l-4 mb-5`, { backgroundColor: colors.inputBg, borderLeftColor: colors.primary }]}>
                        <Text style={[tw`text-[14px] font-bold italic leading-6`, { color: colors.textSecondary }]}>
                            "{content.content.introduction}"
                        </Text>
                    </View>
                )}

                {/* Dynamic Content */}
                {content.content?.sections?.map((section, idx) => (
                    <View key={idx} style={tw`mb-6`}>
                        <View style={tw`flex-row items-center gap-3 mb-3`}>
                            <View style={[tw`w-10 h-10 rounded-xl items-center justify-center`, { backgroundColor: idx % 2 === 0 ? '#10B98120' : '#EF444420' }]}>
                                {idx % 2 === 0 ? <Users size={20} color="#10B981" /> : <ShieldAlert size={20} color="#EF4444" />}
                            </View>
                            <Text style={[tw`text-xl font-black`, { letterSpacing: -0.5, color: colors.text }]}>{section.title}</Text>
                        </View>

                        <Text style={[tw`text-[14px] font-medium leading-6 mb-4`, { color: colors.textSecondary }]}>
                            {section.body}
                        </Text>

                        {section.roles && (
                            <View style={tw`flex-row flex-wrap gap-2 mb-4`}>
                                {section.roles.map((role, ridx) => (
                                    <View key={ridx} style={[tw`px-4 py-2 rounded-full border`, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                                        <Text style={[tw[text-[10px] font-black uppercase], { color: colors.textSecondary }]}>{role}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {section.list && (
                            <View style={tw`gap-3 mb-4`}>
                                {section.list.map((item, lidx) => (
                                    <View key={lidx} style={[tw`flex-row items-start gap-4 p-4 rounded-2xl`, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                                        <View style={[tw`w-6 h-6 rounded-lg items-center justify-center`, { backgroundColor: colors.text }]}>
                                            <Text style={[tw`text-[10px] font-black`, { color: colors.background }]}>{lidx + 1}</Text>
                                        </View>
                                        <Text style={[tw`flex-1 text-[13px] font-bold leading-5`, { color: colors.textSecondary }]}>{item}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                ))}

                {content.content?.footer && (
                    <View style={[tw`p-6 rounded-[32px] bg-slate-900 mb-6 shadow-xl`]}>
                        <Text style={tw`text-slate-400 text-center text-[10px] font-bold italic leading-5`}>
                            {content.content.footer.note}
                        </Text>
                    </View>
                )}

                <TouchableOpacity 
                    style={[tw`flex-row items-center justify-center gap-3 p-4 rounded-2xl border border-dashed`, { borderColor: colors.border }]}
                    onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                >
                    <Mail size={20} color={colors.primary} />
                    <Text style={[tw`font-bold text-xs`, { color: colors.textSecondary }]}>Email Privacy Hub</Text>
                </TouchableOpacity>

                <View style={tw`mt-8 items-center`}>
                    <Text style={[tw`text-[10px] font-black`, { letterSpacing: 2, color: colors.textSecondary }]}>© {new Date().getFullYear()} KrishYantra. All rights reserved</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default TargetAudienceScreen;
