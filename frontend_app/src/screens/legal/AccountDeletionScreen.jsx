import React, { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../../config';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2, AlertTriangle, ShieldCheck, ChevronLeft, Mail, Info } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import tw from 'twrnc';

const AccountDeletionScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const [confirmed, setConfirmed] = useState(false);
    const [email, setEmail] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const [error, setError] = useState(null);

    const handleSubmit = async () => {
        if (!confirmed || !email) return;
        
        try {
            setLoading(true);
            setError(null);
            const res = await axios.post(`${API_URL}/legal/delete-request`, {
                email,
                reason
            });
            if (res.data.success) {
                setSubmitted(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
                <View style={[tw`flex-1 justify-center items-center px-10`]}>
                    <View style={[tw`w-24 h-24 rounded-full items-center justify-center mb-8`, { backgroundColor: '#10B98120' }]}>
                        <ShieldCheck size={50} color="#10B981" />
                    </View>
                    <Text style={[tw`text-2xl font-black text-center mb-4`, { color: colors.text }]}>Request Received</Text>
                    <Text style={[tw`text-center font-medium leading-6 mb-10`, { color: colors.textSecondary }]}>
                        Your account deletion request for {email} has been submitted. Our team will process it within 7 business days.
                    </Text>
                    <TouchableOpacity 
                        onPress={() => navigation.navigate('MainTabs')}
                        style={[tw`w-full py-5 rounded-2xl items-center`, { backgroundColor: colors.primary }]}
                    >
                        <Text style={tw`text-white font-black text-lg`}>Return Home</Text>
                    </TouchableOpacity>
                </View>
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
                <Text style={[tw`flex-1 text-center text-lg font-black mr-10`, { color: colors.text }]}>Delete <Text style={tw`text-emerald-600`}>Account</Text></Text>
            </View>

            <ScrollView contentContainerStyle={tw`p-6 pb-12`} showsVerticalScrollIndicator={false}>
                <View style={[tw`flex-row items-center gap-4 bg-red-500 p-8 rounded-[36px] mb-8 overflow-hidden`]}>
                    <View style={tw`flex-1`}>
                        <Text style={tw`text-white text-2xl font-black mb-1`}>Critical Action</Text>
                        <Text style={tw`text-red-100 font-bold text-xs`}>Permanent removal of your profile</Text>
                    </View>
                    <Trash2 size={40} color="white" opacity={0.5} />
                </View>

                <View style={[tw`p-6 rounded-3xl border border-dashed mb-8`, { backgroundColor: isDark ? '#92400E20' : '#FFFBEB', borderColor: '#F59E0B' }]}>
                    <View style={tw`flex-row gap-3 mb-4`}>
                        <AlertTriangle size={20} color="#F59E0B" />
                        <Text style={[tw`text-base font-black`, { color: isDark ? '#F59E0B' : '#B45309' }]}>Important Information</Text>
                    </View>
                    <View style={tw`gap-2`}>
                        {[
                            "Profile & personal details will be removed.",
                            "All plot records and soil history will be wiped.",
                            "Access to premium AI analysis will be lost.",
                            "This action cannot be undone."
                        ].map((text, i) => (
                            <Text key={i} style={[tw`text-xs font-bold leading-5`, { color: isDark ? '#FCD34D' : '#92400E' }]}>• {text}</Text>
                        ))}
                    </View>
                </View>

                <View style={tw`gap-6`}>
                    <View>
                        <Text style={[tw`text-[11px] font-black uppercase mb-2 ml-1`, { letterSpacing: 2, color: colors.textSecondary }]}>Confirm Email Address</Text>
                        <View style={[tw`flex-row items-center border rounded-2xl px-4 py-3`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                            <Mail size={18} color={colors.textSecondary} />
                            <TextInput
                                style={[tw`flex-1 ml-3 font-bold text-base`, { color: colors.text }]}
                                placeholder="Enter your email"
                                placeholderTextColor={colors.textSecondary + '80'}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>
                    </View>

                    <View>
                        <Text style={[tw`text-[11px] font-black uppercase mb-2 ml-1`, { letterSpacing: 2, color: colors.textSecondary }]}>Reason (Optional)</Text>
                        <TextInput
                            style={[tw`border rounded-2xl px-5 py-4 font-bold text-base h-32`, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                            placeholder="Why are you leaving us?"
                            placeholderTextColor={colors.textSecondary + '80'}
                            value={reason}
                            onChangeText={setReason}
                            multiline
                            textAlignVertical="top"
                        />
                    </View>

                    {error && (
                        <View style={[tw`p-4 rounded-2xl bg-red-50 border border-red-100`, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2' }]}>
                            <Text style={tw`text-red-500 font-bold text-xs text-center`}>{error}</Text>
                        </View>
                    )}

                    <TouchableOpacity 
                        style={tw`flex-row items-start gap-3 mt-2`}
                        onPress={() => setConfirmed(!confirmed)}
                        activeOpacity={0.8}
                    >
                        <View style={[tw`w-6 h-6 rounded-lg border-2 items-center justify-center`, { borderColor: confirmed ? '#EF4444' : colors.border, backgroundColor: confirmed ? '#EF4444' : 'transparent' }]}>
                            {confirmed && <ShieldCheck size={14} color="white" />}
                        </View>
                        <Text style={[tw`flex-1 text-xs font-bold leading-5`, { color: colors.textSecondary }]}>
                            I understand that my account and all data will be <Text style={tw`text-red-500`}>permanently deleted</Text> and cannot be recovered.
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[tw`py-5 rounded-2xl items-center shadow-lg mt-6`, { backgroundColor: confirmed && email ? '#EF4444' : colors.border, opacity: confirmed && email ? 1 : 0.5 }]}
                        onPress={handleSubmit}
                        disabled={!confirmed || !email || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={tw`text-white font-black text-lg`}>REQUEST DELETION</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={[tw`flex-row items-center gap-3 mt-10 p-4 rounded-2xl bg-slate-100`, { backgroundColor: colors.inputBg }]}>
                    <Info size={16} color={colors.textSecondary} />
                    <Text style={[tw`flex-1 text-[10px] font-bold leading-4`, { color: colors.textSecondary }]}>
                        As per Play Store policies, we process deletion requests promptly following identity verification.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default AccountDeletionScreen;
