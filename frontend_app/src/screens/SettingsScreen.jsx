import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Switch, TextInput, Alert, Linking, StatusBar
} from 'react-native';
import {
    Settings, Moon, Sun, MapPin, Shield, HelpCircle,
    Bell, Thermometer, Lock, ChevronRight, RotateCcw, Globe,
    Mail, Eye, EyeOff, Save, ExternalLink, MessageCircle,
    FileText, Smartphone, Fingerprint, ArrowLeft
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const SettingsScreen = ({ navigation }) => {
    const { theme, toggleTheme, isDark, colors } = useTheme();
    const { translations, toggleLanguage, language } = useLanguage();
    const { settings, updateSetting, resetSettings } = useSettings();
    const { showToast } = useToast();
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
    const [showPassword, setShowPassword] = useState(false);

    const handlePasswordChange = useCallback(() => {
        if (passwordData.new !== passwordData.confirm) {
            showToast('Passwords do not match', 'error');
            return;
        }
        if (passwordData.new.length < 8) {
            showToast('Password must be at least 8 characters', 'error');
            return;
        }
        showToast('Password changed successfully!', 'success');
        setShowPasswordForm(false);
        setPasswordData({ current: '', new: '', confirm: '' });
    }, [passwordData, showToast]);

    const handleReset = useCallback(() => {
        Alert.alert(
            'Reset Settings',
            'This will restore all settings to their defaults. Are you sure?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reset', style: 'destructive', onPress: () => {
                        resetSettings();
                        showToast('Settings reset to defaults', 'info');
                    }
                }
            ]
        );
    }, [resetSettings, showToast]);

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
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Customize your experience</Text>
                </View>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* ═══ APPEARANCE ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title="APPEARANCE" icon={Moon} />
                    <SettingRow
                        icon={isDark ? Moon : Sun}
                        label="Dark Mode"
                        description={isDark ? 'Dark theme active' : 'Light theme active'}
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
                        label="App Language"
                        description={language === 'en' ? 'Current: English' : 'वर्तमान: हिन्दी'}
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
                        label="Temperature Unit"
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
                    <SectionHeader title="LOCATION" icon={MapPin} />
                    <SettingRow
                        icon={Globe}
                        label="Auto-Detect Location"
                        description="Use GPS for weather & farming data"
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
                        label="Default Location"
                        description={settings.defaultLocation?.name || 'New Delhi, India'}
                    >
                        <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                            <Text style={[styles.badgeText, { color: colors.primary }]}>
                                {settings.defaultLocation?.name?.split(',')[0] || 'Delhi'}
                            </Text>
                        </View>
                    </SettingRow>
                </View>

                {/* ═══ SECURITY ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title="SECURITY" icon={Shield} />
                    <SettingRow
                        icon={Lock}
                        label="Change Password"
                        description="Update your account password"
                        onPress={() => setShowPasswordForm(!showPasswordForm)}
                    />

                    {showPasswordForm && (
                        <View style={[styles.passwordForm, { backgroundColor: colors.inputBg }]}>
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                                placeholder="Current Password"
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!showPassword}
                                value={passwordData.current}
                                onChangeText={(text) => setPasswordData({ ...passwordData, current: text })}
                            />
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                                placeholder="New Password"
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!showPassword}
                                value={passwordData.new}
                                onChangeText={(text) => setPasswordData({ ...passwordData, new: text })}
                            />
                            <TextInput
                                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                                placeholder="Confirm New Password"
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!showPassword}
                                value={passwordData.confirm}
                                onChangeText={(text) => setPasswordData({ ...passwordData, confirm: text })}
                            />
                            <View style={styles.passwordActions}>
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.showPassBtn}>
                                    {showPassword ? <EyeOff size={14} color={colors.textSecondary} /> : <Eye size={14} color={colors.textSecondary} />}
                                    <Text style={[styles.showPassText, { color: colors.textSecondary }]}>
                                        {showPassword ? 'Hide' : 'Show'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handlePasswordChange} style={styles.updateBtn}>
                                    <Save size={14} color="#FFF" />
                                    <Text style={styles.updateBtnText}>Update</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    <SettingRow
                        icon={Fingerprint}
                        label="Biometric Lock"
                        description="Use fingerprint/face to unlock"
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
                        label="Two-Factor Auth"
                        description={settings.twoFactorEnabled ? 'Active' : 'Disabled'}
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
                        label="Login Notifications"
                        description="Email alerts for new logins"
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
                    <SectionHeader title="NOTIFICATIONS" icon={Bell} />
                    <SettingRow icon={Bell} label="Push Notifications" description="Allow push notifications">
                        <Switch
                            value={settings.pushNotifications}
                            onValueChange={() => updateSetting('pushNotifications', !settings.pushNotifications)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.pushNotifications ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow icon={Bell} label="Weather Alerts" description="Severe weather notifications">
                        <Switch
                            value={settings.weatherAlerts}
                            onValueChange={() => updateSetting('weatherAlerts', !settings.weatherAlerts)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.weatherAlerts ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow icon={Bell} label="Market Updates" description="Crop price changes">
                        <Switch
                            value={settings.marketUpdates}
                            onValueChange={() => updateSetting('marketUpdates', !settings.marketUpdates)}
                            trackColor={{ false: '#E2E8F0', true: '#6EE7B7' }}
                            thumbColor={settings.marketUpdates ? '#10B981' : '#FFF'}
                        />
                    </SettingRow>
                    <SettingRow icon={Bell} label="Crop Reminders" description="Seasonal farming reminders">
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
                    <SectionHeader title="HELP & SUPPORT" icon={HelpCircle} />
                    <SettingRow
                        icon={MessageCircle}
                        label="Contact Support"
                        description="Get help from our team"
                        onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                    />
                    <SettingRow
                        icon={FileText}
                        label="FAQ"
                        description="Frequently asked questions"
                        onPress={() => showToast('FAQ coming soon!', 'info')}
                    />
                    <SettingRow
                        icon={ExternalLink}
                        label="Privacy Policy"
                        description="How we handle your data"
                        onPress={() => showToast('Privacy Policy coming soon!', 'info')}
                    />
                    <SettingRow
                        icon={Smartphone}
                        label="App Version"
                        description="KrisYantra Mobile v1.0.0"
                    />
                </View>

                {/* ═══ DANGER ZONE ═══ */}
                <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <SectionHeader title="ADVANCED" icon={RotateCcw} />
                    <SettingRow
                        icon={RotateCcw}
                        label="Reset All Settings"
                        description="Restore default preferences"
                        onPress={handleReset}
                        danger
                    />
                </View>

                <View style={{ height: 40 }} />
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
