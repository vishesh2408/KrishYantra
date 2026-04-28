import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
    ChevronLeft, Shield, Lock, Eye, FileText, 
    ChevronRight, ShieldCheck, Database, Users, 
    ArrowRight, Mail, Fingerprint, ShieldAlert, Trash2
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import tw from 'twrnc';

const SecurityPrivacyScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();

    const MenuRow = ({ icon: Icon, label, desc, onPress, color = colors.primary }) => (
        <TouchableOpacity 
            style={[tw`flex-row items-center p-5 rounded-3xl mb-4 border`, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={[tw`w-12 h-12 rounded-2xl items-center justify-center mr-4`, { backgroundColor: isDark ? color + '20' : color + '10' }]}>
                <Icon size={22} color={color} />
            </View>
            <View style={tw`flex-1`}>
                <Text style={[tw`text-base font-black mb-0.5`, { color: colors.text }]}>{label}</Text>
                <Text style={[tw`text-xs font-bold`, { color: colors.textSecondary }]}>{desc}</Text>
            </View>
            <ChevronRight size={18} color={colors.border} />
        </TouchableOpacity>
    );

    const SectionHeader = ({ title }) => (
        <Text style={[tw`text-[11px] font-black uppercase ml-4 mb-4 mt-2`, { letterSpacing: 2, color: colors.textSecondary }]}>
            {title}
        </Text>
    );

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[tw`flex-row items-center px-4 py-4 border-b`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[tw`flex-1 text-center text-lg font-black mr-10`, { color: colors.text }]}>Security & <Text style={tw`text-emerald-600`}>Privacy</Text></Text>
            </View>

            <ScrollView contentContainerStyle={tw`p-6 pb-10`} showsVerticalScrollIndicator={false}>
                {/* Hero Card */}
                <View style={[tw`p-8 rounded-[40px] mb-8 items-center border`, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5', borderColor: isDark ? '#065F46' : '#D1FAE5' }]}>
                    <View style={[tw`w-16 h-16 rounded-[24px] bg-white items-center justify-center mb-4 shadow-sm`]}>
                        <ShieldCheck size={32} color="#059669" />
                    </View>
                    <Text style={[tw`text-2xl font-black mb-1`, { color: colors.text }]}>Trust Center</Text>
                    <Text style={[tw`text-xs font-bold text-center px-6`, { color: colors.textSecondary }]}>Manage your account security and review our transparency policies.</Text>
                </View>

                {/* Security Section */}
                <SectionHeader title="Account Security" />
                <MenuRow 
                    icon={Lock} 
                    label="Login & Password" 
                    desc="Update your account credentials"
                    onPress={() => navigation.navigate('Settings')} 
                    color="#F59E0B"
                />
                <MenuRow 
                    icon={Fingerprint} 
                    label="Device Security" 
                    desc="Biometrics & screen lock settings"
                    onPress={() => navigation.navigate('Settings')}
                    color="#6366F1"
                />

                {/* Privacy Section */}
                <View style={tw`mt-4`}>
                    <SectionHeader title="Privacy & Data" />
                    <MenuRow 
                        icon={Database} 
                        label="Data Safety" 
                        desc="What we collect and how it's used"
                        onPress={() => navigation.navigate('DataSafety')}
                        color="#10B981"
                    />
                    <MenuRow 
                        icon={Eye} 
                        label="Privacy Policy" 
                        desc="Detailed breakdown of your rights"
                        onPress={() => navigation.navigate('PrivacyPolicy')}
                        color="#3B82F6"
                    />
                    <MenuRow 
                        icon={Users} 
                        label="Target Audience" 
                        desc="Usage policies and child safety"
                        onPress={() => navigation.navigate('TargetAudience')}
                        color="#8B5CF6"
                    />
                    <MenuRow 
                        icon={FileText} 
                        label="Terms of Service" 
                        desc="User agreement and legal terms"
                        onPress={() => navigation.navigate('TermsOfService')}
                        color="#64748B"
                    />
                    <MenuRow 
                        icon={Trash2} 
                        label="Account Deletion" 
                        desc="Permanently remove your profile & data"
                        onPress={() => navigation.navigate('AccountDeletion')}
                        color="#EF4444"
                    />
                </View>

                {/* Accountability */}
                <TouchableOpacity 
                    style={[tw`mt-6 p-6 rounded-3xl border border-dashed flex-row items-center gap-4`, { borderColor: colors.border }]}
                    onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                >
                    <View style={[tw`w-10 h-10 rounded-xl items-center justify-center`, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2' }]}>
                        <ShieldAlert size={20} color="#EF4444" />
                    </View>
                    <View style={tw`flex-1`}>
                        <Text style={[tw`text-sm font-black`, { color: colors.text }]}>Report a Concern</Text>
                        <Text style={[tw`text-[11px] font-bold`, { color: colors.textSecondary }]}>Contact our privacy protection team</Text>
                    </View>
                    <ArrowRight size={16} color={colors.textSecondary} />
                </TouchableOpacity>

                <View style={tw`mt-6 items-center`}>
                    <Text style={[tw`text-[10px] font-black text-slate-400`, { letterSpacing: 2 }]}>© {new Date().getFullYear()} KrishYantra. All rights reserved</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default SecurityPrivacyScreen;
