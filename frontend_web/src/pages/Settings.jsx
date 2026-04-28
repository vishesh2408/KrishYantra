import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Settings as SettingsIcon, Moon, Sun, MapPin, Shield, HelpCircle,
    Bell, Thermometer, Lock, ChevronRight, RotateCcw, Globe,
    Mail, Eye, EyeOff, Save, ExternalLink, MessageCircle, FileText,
    Smartphone, Monitor, Trash2, Download, Scale
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import useAuth from '../features/auth/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const ToggleSwitch = ({ enabled, onToggle, size = 'md' }) => {
    const dims = size === 'sm' ? { w: 'w-10', h: 'h-5', dot: 'w-4 h-4', translate: 'translate-x-5' } :
        { w: 'w-12', h: 'h-6', dot: 'w-5 h-5', translate: 'translate-x-6' };
    return (
        <button
            onClick={onToggle}
            className={`${dims.w} ${dims.h} rounded-full transition-all duration-300 relative ${enabled ? 'bg-emerald-500 shadow-lg shadow-emerald-200' : 'bg-slate-200'
                }`}
        >
            <span className={`absolute top-0.5 left-0.5 ${dims.dot} bg-white rounded-full shadow transition-transform duration-300 ${enabled ? dims.translate : ''}`} />
        </button>
    );
};

const SettingRow = ({ icon: Icon, label, description, children, onClick, danger }) => (
    <div
        className={`flex items-center justify-between py-4 px-1 border-b border-slate-100 last:border-0 ${onClick ? 'cursor-pointer hover:bg-slate-50 -mx-4 px-5 rounded-xl transition-colors' : ''}`}
        onClick={onClick}
    >
        <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${danger ? 'bg-red-50' : 'bg-emerald-50'}`}>
                <Icon size={20} className={danger ? 'text-red-500' : 'text-emerald-600'} />
            </div>
            <div className="min-w-0">
                <p className={`font-semibold text-sm ${danger ? 'text-red-600' : 'text-slate-700'}`}>{label}</p>
                {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
            </div>
        </div>
        <div className="shrink-0 ml-4">
            {children || (onClick && <ChevronRight size={18} className="text-slate-300" />)}
        </div>
    </div>
);

const SectionCard = ({ title, icon: Icon, children }) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
    >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <Icon size={18} className="text-emerald-500" />
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">{title}</h3>
        </div>
        <div className="px-6 py-2">
            {children}
        </div>
    </motion.div>
);

const Settings = () => {
    const { theme, toggleTheme, isDark } = useTheme();
    const { translations, toggleLanguage, language } = useLanguage();
    const { settings, updateSetting, resetSettings } = useSettings();
    const { showToast } = useToast();
    const { user } = useAuth();
    const navigate = useNavigate();
    const t = translations?.settings || {};
    const common = translations?.forms?.common || {};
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
        // TODO: API call to change password
        showToast('Password changed successfully!', 'success');
        setShowPasswordForm(false);
        setPasswordData({ current: '', new: '', confirm: '' });
    }, [passwordData, showToast]);

    const handleReset = useCallback(() => {
        resetSettings();
        showToast('Settings reset to defaults', 'info');
    }, [resetSettings, showToast]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-200">
                            <SettingsIcon size={24} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800">{t.title}</h1>
                            <p className="text-sm text-slate-400">{t.subtitle}</p>
                        </div>
                    </div>
                </motion.div>

                <div className="space-y-5">

                    {/* ═══ APPEARANCE ═══ */}
                    <SectionCard title={t.sections?.appearance || "Appearance"} icon={Monitor}>
                        <SettingRow
                            icon={isDark ? Moon : Sun}
                            label={t.labels?.darkMode || "Dark Mode"}
                            description={isDark ? (t.labels?.darkDesc || 'Currently using dark theme') : (t.labels?.lightDesc || 'Currently using light theme')}
                        >
                            <ToggleSwitch enabled={isDark} onToggle={toggleTheme} />
                        </SettingRow>
                        <SettingRow
                            icon={Thermometer}
                            label={t.labels?.tempUnit || "Temperature Unit"}
                            description={t.labels?.tempDesc || "Used across weather displays"}
                        >
                            <select
                                value={settings.temperatureUnit}
                                onChange={(e) => updateSetting('temperatureUnit', e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                <option value="celsius">°C Celsius</option>
                                <option value="fahrenheit">°F Fahrenheit</option>
                            </select>
                        </SettingRow>
                        <SettingRow
                            icon={Globe}
                            label={t.labels?.appLang || "App Language"}
                            description={t.labels?.langDesc || "Choose your preferred language"}
                        >
                            <button
                                onClick={toggleLanguage}
                                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-black text-emerald-600 uppercase transition-all hover:bg-emerald-50 hover:border-emerald-100"
                            >
                                {language === 'en' ? 'Hindi (हिन्दी)' : 'English'}
                            </button>
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ LOCATION ═══ */}
                    <SectionCard title={t.sections?.location || "Location"} icon={MapPin}>
                        <SettingRow
                            icon={Globe}
                            label={t.labels?.autoLoc || "Auto-Detect Location"}
                            description={t.labels?.autoLocDesc || "Use browser geolocation for weather & farming data"}
                        >
                            <ToggleSwitch
                                enabled={settings.autoDetectLocation}
                                onToggle={() => updateSetting('autoDetectLocation', !settings.autoDetectLocation)}
                            />
                        </SettingRow>
                        <SettingRow
                            icon={MapPin}
                            label={t.labels?.defLoc || "Default Location"}
                            description={settings.defaultLocation?.name || 'Phagwara, India'}
                        >
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                                {settings.defaultLocation?.name?.split(',')[0] || 'Phagwara'}
                            </span>
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ SECURITY ═══ */}
                    <SectionCard title={t.sections?.security || "Security"} icon={Shield}>
                        <SettingRow
                            icon={Lock}
                            label={t.labels?.changePass || "Change Password"}
                            description={t.labels?.passDesc || "Update your account password"}
                            onClick={() => setShowPasswordForm(!showPasswordForm)}
                        />

                        <AnimatePresence>
                            {showPasswordForm && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="bg-slate-50 rounded-2xl p-5 mb-4 space-y-3">
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder={t.placeholders?.currentPass || "Current Password"}
                                                value={passwordData.current}
                                                onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                            />
                                        </div>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder={t.placeholders?.newPass || "New Password"}
                                            value={passwordData.new}
                                            onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder={t.placeholders?.confirmPass || "Confirm New Password"}
                                            value={passwordData.confirm}
                                            onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                        <div className="flex items-center justify-between pt-1">
                                            <button
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600"
                                            >
                                                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                                {showPassword ? (t.actions?.hide || 'Hide') : (t.actions?.show || 'Show')}
                                            </button>
                                            <button
                                                onClick={handlePasswordChange}
                                                className="bg-emerald-600 text-white text-sm font-bold px-5 py-2 rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                            >
                                                <Save size={14} /> {t.actions?.update || "Update"}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <SettingRow
                            icon={Shield}
                            label={t.labels?.twoFactor || "Two-Factor Authentication"}
                            description={settings.twoFactorEnabled ? (t.labels?.twoFactorDesc || 'Active — Extra layer of security') : (t.labels?.twoFactorOff || 'Disabled — Enable for extra protection')}
                        >
                            <ToggleSwitch
                                enabled={settings.twoFactorEnabled}
                                onToggle={() => {
                                    updateSetting('twoFactorEnabled', !settings.twoFactorEnabled);
                                    showToast(
                                        settings.twoFactorEnabled ? '2FA Disabled' : '2FA Enabled!',
                                        settings.twoFactorEnabled ? 'info' : 'success'
                                    );
                                }}
                            />
                        </SettingRow>

                        <SettingRow
                            icon={Mail}
                            label={t.labels?.loginNotif || "Login Notifications"}
                            description={t.labels?.loginNotifDesc || "Get email alerts for new logins"}
                        >
                            <ToggleSwitch
                                enabled={settings.loginNotifications}
                                onToggle={() => updateSetting('loginNotifications', !settings.loginNotifications)}
                            />
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ DATA & PRIVACY ═══ */}
                    <SectionCard title={t.sections?.privacy || "Data & Privacy"} icon={Shield}>

                        <SettingRow
                            icon={Eye}
                            label={t.labels?.permGuide || "Permission Guide"}
                            description={t.labels?.permDesc || "How we use Camera & Location"}
                            onClick={() => showToast('We use Camera for Disease Detection & Location for Precision Farming. See Privacy Policy.', 'info')}
                        />
                    </SectionCard>

                    {/* ═══ NOTIFICATIONS ═══ */}
                    <SectionCard title={t.sections?.notifications || "Notifications"} icon={Bell}>
                        <SettingRow
                            icon={Bell}
                            label={t.labels?.weatherAlerts || "Weather Alerts"}
                            description={t.labels?.weatherDesc || "Get notified about severe weather"}
                        >
                            <ToggleSwitch
                                enabled={settings.weatherAlerts}
                                onToggle={() => updateSetting('weatherAlerts', !settings.weatherAlerts)}
                            />
                        </SettingRow>
                        <SettingRow
                            icon={Bell}
                            label={t.labels?.marketUpdates || "Market Updates"}
                            description={t.labels?.marketDesc || "Crop price change notifications"}
                        >
                            <ToggleSwitch
                                enabled={settings.marketUpdates}
                                onToggle={() => updateSetting('marketUpdates', !settings.marketUpdates)}
                            />
                        </SettingRow>
                        <SettingRow
                            icon={Bell}
                            label={t.labels?.cropReminders || "Crop Reminders"}
                            description={t.labels?.cropDesc || "Seasonal farming reminders"}
                        >
                            <ToggleSwitch
                                enabled={settings.cropReminders}
                                onToggle={() => updateSetting('cropReminders', !settings.cropReminders)}
                            />
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ HELP & SUPPORT ═══ */}
                    <SectionCard title={t.sections?.support || "Help & Support"} icon={HelpCircle}>
                        <SettingRow
                            icon={MessageCircle}
                            label={t.labels?.contact || "Contact Support"}
                            description={t.labels?.contactDesc || "Get help from our team"}
                            onClick={() => window.open('mailto:krishyantra2408@gmail.com', '_blank')}
                        />
                        <SettingRow
                            icon={FileText}
                            label={t.labels?.faq || "FAQ"}
                            description={t.labels?.faqDesc || "Frequently asked questions"}
                            onClick={() => navigate('/faq')}
                        />
                        <SettingRow
                            icon={ExternalLink}
                            label={t.labels?.privacy || "Privacy Policy"}
                            description={t.labels?.privacyDesc || "How we handle your data"}
                            onClick={() => navigate('/privacy-policy')}
                        />
                        <SettingRow
                            icon={Shield}
                            label={t.labels?.dataSafety || "Data Safety"}
                            description={t.labels?.dataSafetyDesc || "How we protect your info"}
                            onClick={() => navigate('/data-safety')}
                        />
                        <SettingRow
                            icon={Scale}
                            label={t.labels?.terms || "Terms of Service"}
                            description={t.labels?.termsDesc || "User agreement and disclaimers"}
                            onClick={() => navigate('/terms-of-service')}
                        />
                        <SettingRow
                            icon={Smartphone}
                            label={t.labels?.version || "App Version"}
                            description="KrishYantra v1.0.0"
                        />
                    </SectionCard>

                    {/* ═══ DANGER ZONE ═══ */}
                    <SectionCard title={t.sections?.advanced || "Advanced & Security"} icon={RotateCcw}>
                        <SettingRow
                            icon={RotateCcw}
                            label={t.labels?.reset || "Reset All Settings"}
                            description={t.labels?.resetDesc || "Restore default preferences"}
                            onClick={handleReset}
                            danger
                        />
                        <SettingRow
                            icon={Trash2}
                            label={t.labels?.delete || "Delete Account"}
                            description={t.labels?.deleteDesc || "Permanently remove your account and data"}
                            onClick={() => navigate('/delete-account')}
                            danger
                        />
                    </SectionCard>

                    {/* Footer */}
                    <p className="text-center text-xs text-slate-300 pb-4">
                        Logged in as <span className="font-bold">{user?.email || 'Guest'}</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Settings;
