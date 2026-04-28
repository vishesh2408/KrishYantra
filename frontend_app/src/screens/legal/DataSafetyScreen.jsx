import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Database, ShieldCheck, Cpu, Share2, HardDrive, ChevronLeft, Mail, Shield, RefreshCcw } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import { API_URL } from '../../config';
import tw from 'twrnc';

const DataSafetyScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/legal/data_safety`);
            if (res.data.success) {
                setContent(res.data.data);
            }
        } catch (err) {
            setError('Failed to load data safety details.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    if (loading) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center`, { backgroundColor: '#0f172a' }]}>
                <ActivityIndicator size="large" color="#10B981" />
                <Text style={tw`mt-4 font-bold text-slate-400`}>Syncing Safety Protocols...</Text>
            </SafeAreaView>
        );
    }

    if (error || !content) {
        return (
            <SafeAreaView style={[tw`flex-1 justify-center items-center px-10`, { backgroundColor: '#0f172a' }]}>
                <Text style={tw`text-center font-bold mb-6 text-slate-400`}>{error}</Text>
                <TouchableOpacity onPress={fetchContent} style={tw`flex-row items-center gap-2 p-4 rounded-2xl bg-emerald-600`}>
                    <RefreshCcw size={20} color="#FFF" />
                    <Text style={tw`text-white font-black`}>Retry</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const collectSection = content.content?.sections?.find(s => s.title.includes('collect'));
    const usageSection = content.content?.sections?.find(s => s.title.includes('used'));
    const shareSection = content.content?.sections?.find(s => s.title.includes('shared'));
    const controlSection = content.content?.sections?.find(s => s.title.includes('control'));
    const complianceSection = content.content?.sections?.find(s => s.title.includes('Compliance'));

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: '#0f172a' }]}>
            {/* Header */}
            <View style={[tw`flex-row items-center px-4 py-2 border-b border-slate-800`, { backgroundColor: '#1e293b' }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`p-2 rounded-xl bg-slate-800`}>
                    <ChevronLeft size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={tw`flex-1 text-center text-lg font-black mr-10 text-white`}>
                    {content.title?.split(' ')[0] || ''}{' '}
                    <Text style={tw`text-emerald-500`}>{content.title?.split(' ').slice(1).join(' ') || ''}</Text>
                </Text>
            </View>

            <ScrollView contentContainerStyle={tw`p-4 pb-12`} showsVerticalScrollIndicator={false}>
                {/* Hero Box */}
                <View style={tw`p-6 rounded-[40px] bg-[#1e293b] border border-slate-800 mb-6 items-center overflow-hidden`}>
                    <View style={tw`w-16 h-16 rounded-[28px] bg-white items-center justify-center mb-6 shadow-xl`}>
                        <Database size={32} color="#0f172a" />
                    </View>
                    <Text style={tw`text-3xl font-black mb-2 text-white`}>{content.title}</Text>
                    <Text style={tw`text-[15px] font-bold text-center px-2 text-slate-400 leading-6`}>
                        {content.content?.introduction}
                    </Text>
                </View>

                {/* What data we collect */}
                {collectSection && (
                    <View style={tw`p-5 rounded-[40px] bg-[#1e293b] border border-slate-800 mb-6`}>
                        <View style={tw`flex-row items-center gap-4 mb-6`}>
                            <View style={tw`w-12 h-12 bg-emerald-500/10 rounded-2xl items-center justify-center border border-emerald-500/20`}>
                                <HardDrive size={24} color="#10B981" />
                            </View>
                            <Text style={tw`text-2xl font-black text-white`}>{collectSection.title}</Text>
                        </View>
                        <View style={tw`gap-4`}>
                            {collectSection.subsections?.map((sub, sidx) => (
                                <View key={sidx} style={tw`flex-row gap-4`}>
                                    <View style={tw`w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2.5`} />
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`font-black text-base text-white uppercase mb-1`, { letterSpacing: 1.5 }]}>{sub.title}</Text>
                                        <Text style={tw`text-[14px] font-medium leading-6 text-slate-400`}>{sub.content}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Grid-like Boxes */}
                <View style={tw`gap-6 mb-6`}>
                    {usageSection && (
                        <View style={tw`p-5 rounded-[40px] bg-[#1e293b] border border-slate-800`}>
                            <View style={tw`flex-row items-center gap-4 mb-6`}>
                                <View style={tw`w-10 h-10 bg-amber-500/10 rounded-xl items-center justify-center border border-amber-500/20`}>
                                    <Cpu size={20} color="#F59E0B" />
                                </View>
                                <Text style={tw`text-xl font-black text-white`}>{usageSection.title}</Text>
                            </View>
                            <View style={tw`gap-4`}>
                                {usageSection.list?.map((item, lidx) => (
                                    <View key={lidx} style={tw`flex-row items-center gap-3`}>
                                        <View style={tw`w-1.5 h-1.5 rounded-full bg-amber-500`} />
                                        <Text style={tw`text-lg font-bold text-slate-300`}>{item}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {shareSection && (
                        <View style={tw`p-5 rounded-[40px] bg-[#1e293b] border border-slate-800`}>
                            <View style={tw`flex-row items-center gap-4 mb-6`}>
                                <View style={tw`w-10 h-10 bg-purple-500/10 rounded-xl items-center justify-center border border-purple-500/20`}>
                                    <Share2 size={20} color="#8B5CF6" />
                                </View>
                                <Text style={tw`text-xl font-black text-white`}>{shareSection.title}</Text>
                            </View>
                            <Text style={tw`text-[15px] font-medium leading-6 text-slate-400 mb-6`}>
                                {shareSection.body}
                            </Text>
                            {shareSection.commitment && (
                                <View style={tw`p-5 rounded-[24px] bg-[#0f172a] border border-slate-800`}>
                                    <Text style={[tw`text-[10px] font-black text-slate-500 uppercase mb-3`, { letterSpacing: 2 }]}>OUR COMMITMENT:</Text>
                                    <Text style={tw`text-slate-400 text-[13px] font-bold leading-5`}>
                                        {shareSection.commitment.join(' ')}
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>

                {/* You are in control Box */}
                {controlSection && (
                    <View style={tw`p-6 rounded-[40px] bg-emerald-600 shadow-2xl shadow-emerald-500/30 mb-6`}>
                        <View style={tw`flex-row items-center justify-between gap-6 mb-4`}>
                            <View style={tw`flex-1`}>
                                <Text style={[tw`text-3xl font-black text-white mb-4`, { letterSpacing: -1 }]}>{controlSection.title}</Text>
                                <Text style={tw`text-emerald-50 text-[15px] font-bold leading-6`}>
                                    {controlSection.body}
                                </Text>
                            </View>
                            <View style={tw`w-16 h-16 bg-[#0f172a] rounded-2xl items-center justify-center shadow-xl`}>
                                <Shield size={32} color="#FFF" />
                            </View>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`flex-row`}>
                            {complianceSection?.standards?.map((std, stidx) => (
                                <View key={stidx} style={tw`px-4 py-2 bg-[#0f172a] rounded-full mr-3 border border-slate-800`}>
                                    <Text style={[tw`text-white font-black text-[10px] uppercase`, { letterSpacing: 2 }]}>{std}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Footer */}
                <TouchableOpacity 
                    style={tw`items-center mt-4`}
                    onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                >
                    <Text style={tw`text-slate-500 text-xs font-bold leading-5 text-center`}>
                        Questions about data safety? Reach out to {'\n'}
                        <Text style={[tw`text-emerald-500 underline uppercase`, { letterSpacing: 2 }]}>krishyantra2408@gmail.com</Text>
                    </Text>
                </TouchableOpacity>

                <View style={tw`mt-6 items-center`}>
                    <Text style={[tw`text-[10px] font-black text-slate-400`, { letterSpacing: 1 }]}>© {new Date().getFullYear()} KrishYantra. All rights reserved</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DataSafetyScreen;
