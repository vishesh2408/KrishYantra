import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Switch, TextInput, Alert, Linking, StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    Settings, Moon, Sun, MapPin, Shield, HelpCircle,
    Bell, Thermometer, Lock, ChevronRight, RotateCcw, Globe,
    Mail, Eye, EyeOff, Save, ExternalLink, MessageCircle,
    FileText, Smartphone, Fingerprint, ArrowLeft, ShieldCheck, Users, Brain
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const SettingsScreen = ({ navigation }) => {
    const { theme, toggleTheme, isDark, colors } = useTheme();
    const { translations, toggleLanguage, language } = useLanguage();
    const st = translations?.settings || {};
    const { settings, updateSetting, resetSettings } = useSettings();
    const { showToast } = useToast();
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
    const [showPassword, setShowPassword] = useState(false);

    const handlePasswordChange = useCallback(async () => {
        if (!passwordData.current || !passwordData.new) {
            showToast(st.alerts?.fillFields || 'Please fill all fields', 'error');
            return;
        }
        if (passwordData.new !== passwordData.confirm) {
            showToast(st.alerts?.passMatch || 'Passwords do not match', 'error');
            return;
        }
        if (passwordData.new.length < 8) {
            showToast(st.alerts?.passLength || 'Password must be at least 8 characters', 'error');
            return;
        }

        try {
            const token = await AsyncStorage.getItem('token');
            const { API_URL } = require('../config');
            const axios = require('axios');
            
            const res = await axios.put(`${API_URL}/auth/updatepassword`, 
                { 
                    currentPassword: passwordData.current, 
                    newPassword: passwordData.new 
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                showToast(st.alerts?.passSuccess || 'Password updated successfully!', 'success');
                setShowPasswordForm(false);
                setPasswordData({ current: '', new: '', confirm: '' });
            }
        } catch (err) {
            const msg = err.response?.data?.error || 'Password update failed';
            showToast(msg, 'error');
        }
    }, [passwordData, showToast, st.alerts?.fillFields, st.alerts?.passLength, st.alerts?.passMatch, st.alerts?.passSuccess]);

    const handleReset = useCallback(() => {
        Alert.alert(
            st.alerts?.resetTitle || 'Reset Settings',
            st.alerts?.resetMsg || 'This will restore all settings to their defaults. Are you sure?',
            [
                { text: translations?.common?.close || 'Cancel', style: 'cancel' },
                {
                    text: st.alerts?.resetBtn || 'Reset', style: 'destructive', onPress: () => {
                        resetSettings();
                        showToast(st.alerts?.resetDone || 'Settings reset to defaults', 'info');
                    }
                }
            ]
        );
    }, [resetSettings, showToast, st.alerts?.resetBtn, st.alerts?.resetDone, st.alerts?.resetMsg, st.alerts?.resetTitle, translations?.common?.close]);

    const SectionHeader = ({ title, icon: Icon }) => (
        <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
            <Icon size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
        </View>
    );

    const SettingRow = ({ icon: Icon, label, description, children, onPress, danger }) => (
        <TouchableOpacity
            style={[styles.settingRow, { borderBottomColor: colors.border }]}
            onPress={onPress}
            disabled={!onPress}
            activeOpacity={onPress ? 0.7 : 1}
        >
            <View style={[styles.iconBox, { backgroundColor: danger ? (isDark ? '#450a0a' : '#FEF2F2') : colors.primaryLight }]}>
                <Icon size={18} color={danger ? (isDark ? '#F87171' : '#EF4444') : colors.primary} />
            </View>
            <View style={styles.rowContent}>
                <Text style={[styles.rowLabel, { color: danger ? (isDark ? '#F87171' : '#EF4444') : colors.text }]}>{label}</Text>
                {description && <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{description}</Text>}
            </View>
            <View style={styles.rowAction}>
                {children || (onPress && <ChevronRight size={18} color={colors.textSecondary} />)}
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={colors.statusBar} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={[styles.headerIconBox, { backgroundColor: colors.primary }]}>
                    <Settings size={22} color="#FFF" />
                </View>
                <View>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {st.title?.split(' ')[0] || 'Settings'}{' '}
                        <Text style={{ color: '#059669' }}>{st.title?.split(' ').slice(1).join(' ') || ''}</Text>
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{st.subtitle || 'Customize your experience'}</Text>
                </View>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* ═══ APPEARANCE ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title={st.sections?.appearance || "APPEARANCE"} icon={Moon} />
                    <SettingRow
                        icon={isDark ? Moon : Sun}
                        label={st.labels?.darkMode || "Dark Mode"}
                        description={isDark ? (st.labels?.darkActive || 'Dark theme active') : (st.labels?.lightActive || 'Light theme active')}
                    >
                        <Switch
                            value={isDark}
                            onValueChange={toggleTheme}
                            trackColor={{ false: isDark ? '#334155' : '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={isDark ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow
                        icon={Globe}
                        label={st.labels?.appLang || "App Language"}
                        description={(st.labels?.currentLang || "Current: {lang}").replace('{lang}', language === 'en' ? 'English' : 'हिन्दी')}
                        onPress={toggleLanguage}
                    >
                        <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                            <Text style={[styles.badgeText, { color: colors.primary }]}>
                                {language === 'en' ? 'EN' : 'HI'}
                            </Text>
                        </View>
                    </SettingRow>
                    <SettingRow
                        icon={Thermometer}
                        label={st.labels?.tempUnit || "Temperature Unit"}
                        description={settings.temperatureUnit === 'celsius' ? '°C Celsius' : '°F Fahrenheit'}
                        onPress={() => updateSetting('temperatureUnit', settings.temperatureUnit === 'celsius' ? 'fahrenheit' : 'celsius')}
                    >
                        <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                            <Text style={[styles.badgeText, { color: colors.primary }]}>
                                {settings.temperatureUnit === 'celsius' ? '°C' : '°F'}
                            </Text>
                        </View>
                    </SettingRow>
                </View>

                {/* ═══ LOCATION ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title={st.sections?.location || "LOCATION"} icon={MapPin} />
                    <SettingRow
                        icon={Globe}
                        label={st.labels?.autoLoc || "Auto-Detect Location"}
                        description={st.labels?.autoLocDesc || "Use GPS for weather & farming data"}
                    >
                        <Switch
                            value={settings.autoDetectLocation}
                            onValueChange={() => updateSetting('autoDetectLocation', !settings.autoDetectLocation)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.autoDetectLocation ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow
                        icon={MapPin}
                        label={st.labels?.defLoc || "Default Location"}
                        description={settings.defaultLocation?.name || 'Phagwara, India'}
                    >
                        <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                            <Text style={[styles.badgeText, { color: colors.primary }]}>
                                {settings.defaultLocation?.name?.split(',')[0] || 'Phagwara'}
                            </Text>
                        </View>
                    </SettingRow>
                </View>

                {/* ═══ SECURITY ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title={st.sections?.security || "SECURITY"} icon={Shield} />
                    <SettingRow
                        icon={Lock}
                        label={st.labels?.changePass || "Change Password"}
                        description={st.labels?.changePassDesc || "Update your account password"}
                        onPress={() => setShowPasswordForm(!showPasswordForm)}
                    />

                    {showPasswordForm && (
                        <View style={[styles.passwordForm, { backgroundColor: colors.inputBg }]}>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                                placeholder={st.passForm?.current || "Current Password"}
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!showPassword}
                                value={passwordData.current}
                                onChangeText={(text) => setPasswordData({ ...passwordData, current: text })}
                            />
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                                placeholder={st.passForm?.new || "New Password"}
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!showPassword}
                                value={passwordData.new}
                                onChangeText={(text) => setPasswordData({ ...passwordData, new: text })}
                            />
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                                placeholder={st.passForm?.confirm || "Confirm New Password"}
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!showPassword}
                                value={passwordData.confirm}
                                onChangeText={(text) => setPasswordData({ ...passwordData, confirm: text })}
                            />
                            <View style={styles.passwordActions}>
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.showPassBtn}>
                                    {showPassword ? <EyeOff size={14} color={colors.textSecondary} /> : <Eye size={14} color={colors.textSecondary} />}
                                    <Text style={[styles.showPassText, { color: colors.textSecondary }]}>
                                        {showPassword ? (st.passForm?.hide || 'Hide') : (st.passForm?.show || 'Show')}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handlePasswordChange} style={styles.updateBtn}>
                                    <Save size={14} color="#FFF" />
                                    <Text style={styles.updateBtnText}>{st.passForm?.update || 'Update'}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    <SettingRow
                        icon={Fingerprint}
                        label={st.labels?.biometric || "Biometric Lock"}
                        description={st.labels?.biometricDesc || "Use fingerprint/face to unlock"}
                    >
                        <Switch
                            value={settings.biometricLock}
                            onValueChange={() => {
                                updateSetting('biometricLock', !settings.biometricLock);
                                showToast(settings.biometricLock ? 'Biometric lock disabled' : 'Biometric lock enabled!', 'success');
                            }}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.biometricLock ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>

                    <SettingRow
                        icon={Shield}
                        label={st.labels?.twoFactor || "Two-Factor Auth"}
                        description={st.labels?.twoFactorDesc || (settings.twoFactorEnabled ? 'Active' : 'Disabled')}
                    >
                        <Switch
                            value={settings.twoFactorEnabled}
                            onValueChange={() => {
                                updateSetting('twoFactorEnabled', !settings.twoFactorEnabled);
                                showToast(settings.twoFactorEnabled ? '2FA Disabled' : '2FA Enabled!', 'info');
                            }}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.twoFactorEnabled ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>

                    <SettingRow
                        icon={Mail}
                        label={st.labels?.loginNotif || "Login Notifications"}
                        description={st.labels?.loginNotifDesc || "Email alerts for new logins"}
                    >
                        <Switch
                            value={settings.loginNotifications}
                            onValueChange={() => updateSetting('loginNotifications', !settings.loginNotifications)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.loginNotifications ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                </View>

                {/* ═══ NOTIFICATIONS ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title={st.sections?.notifications || "NOTIFICATIONS"} icon={Bell} />
                    <SettingRow icon={Bell} label={st.labels?.pushNotif || "Push Notifications"} description={st.labels?.pushNotifDesc || "Allow push notifications"}>
                        <Switch
                            value={settings.pushNotifications}
                            onValueChange={() => updateSetting('pushNotifications', !settings.pushNotifications)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.pushNotifications ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow icon={Bell} label={st.labels?.weatherAlerts || "Weather Alerts"} description={st.labels?.weatherAlertsDesc || "Severe weather notifications"}>
                        <Switch
                            value={settings.weatherAlerts}
                            onValueChange={() => updateSetting('weatherAlerts', !settings.weatherAlerts)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.weatherAlerts ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow icon={Bell} label={st.labels?.marketUpdates || "Market Updates"} description={st.labels?.marketUpdatesDesc || "Crop price changes"}>
                        <Switch
                            value={settings.marketUpdates}
                            onValueChange={() => updateSetting('marketUpdates', !settings.marketUpdates)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.marketUpdates ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow icon={Bell} label={st.labels?.cropReminders || "Crop Reminders"} description={st.labels?.cropRemindersDesc || "Seasonal farming reminders"}>
                        <Switch
                            value={settings.cropReminders}
                            onValueChange={() => updateSetting('cropReminders', !settings.cropReminders)}
                            trackColor={{ false: isDark ? '#334155' : '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={isDark ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                </View>

                {/* ═══ HELP ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title={st.sections?.help || "HELP & SUPPORT"} icon={HelpCircle} />
                    <SettingRow
                        icon={MessageCircle}
                        label={st.labels?.contactSupport || "Contact Support"}
                        description={st.labels?.contactSupportDesc || "Get help from our team"}
                        onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                    />
                    <SettingRow
                        icon={FileText}
                        label={st.labels?.faq || "FAQ"}
                        description={st.labels?.faqDesc || "Frequently asked questions"}
                        onPress={() => navigation.navigate('FAQ')}
                    />
                    <SettingRow
                        icon={ExternalLink}
                        label={st.labels?.privacy || "Privacy Policy"}
                        description={st.labels?.privacyDesc || "How we handle your data"}
                        onPress={() => navigation.navigate('PrivacyPolicy')}
                    />
                    <SettingRow
                        icon={ShieldCheck}
                        label={st.labels?.dataSafety || "Data Safety"}
                        description={st.labels?.dataSafetyDesc || "How we protect your info"}
                        onPress={() => navigation.navigate('DataSafety')}
                    />
                    <SettingRow
                        icon={Users}
                        label={st.labels?.target || "Target Audience"}
                        description={st.labels?.targetDesc || "Who this app is for"}
                        onPress={() => navigation.navigate('TargetAudience')}
                    />
                    <SettingRow
                        icon={Brain}
                        label={st.labels?.capabilities || "AI Capabilities"}
                        description={st.labels?.capabilitiesDesc || "Supported crops & logic"}
                        onPress={() => navigation.navigate('Capabilities')}
                    />
                    <SettingRow
                        icon={FileText}
                        label={st.labels?.terms || "Terms of Service"}
                        description={st.labels?.termsDesc || "User agreement and disclaimers"}
                        onPress={() => navigation.navigate('TermsOfService')}
                    />
                    <SettingRow
                        icon={Smartphone}
                        label={st.labels?.version || "App Version"}
                        description="KrishYantra Mobile v1.0.0"
                    />
                </View>

                {/* ═══ DANGER ZONE ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title={st.sections?.advanced || "ADVANCED"} icon={RotateCcw} />
                    <SettingRow
                        icon={RotateCcw}
                        label={st.labels?.resetAll || "Reset All Settings"}
                        description={st.labels?.resetAllDesc || "Restore default preferences"}
                        onPress={handleReset}
                        danger
                    />
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 16,
        gap: 12,
        borderBottomWidth: 1,
    },
    backBtn: {
        padding: 8,
        borderRadius: 12,
    },
    headerIconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: { fontSize: 20, fontWeight: '900' },
    headerSubtitle: { fontSize: 12 },
    scrollView: { flex: 1, padding: 16 },
    sectionCard: {
        borderRadius: 20,
        borderWidth: 1,
        marginBottom: 16,
        overflow: 'hidden',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    sectionTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderBottomWidth: 0.5,
        gap: 12,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rowContent: { flex: 1 },
    rowLabel: { fontSize: 14, fontWeight: '700' },
    rowDesc: { fontSize: 11, marginTop: 2 },
    rowAction: { flexShrink: 0 },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    badgeText: { fontSize: 12, fontWeight: '700' },
    passwordForm: {
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 16,
        borderRadius: 16,
        gap: 10,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 14,
    },
    passwordActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    showPassBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    showPassText: { fontSize: 12 },
    updateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#10B981',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 12,
    },
    updateBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900' },
});

export default SettingsScreen;
