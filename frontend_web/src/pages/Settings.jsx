import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Settings as SettingsIcon, Moon, Sun, MapPin, Shield, HelpCircle,
    Bell, Thermometer, Lock, ChevronRight, RotateCcw, Globe,
    Mail, Eye, EyeOff, Save, ExternalLink, MessageCircle, FileText,
    Smartphone, Monitor, Trash2, Download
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
                            <h1 className="text-2xl font-black text-slate-800">Settings</h1>
                            <p className="text-sm text-slate-400">Customize your KrisYantra experience</p>
                        </div>
                    </div>
                </motion.div>

                <div className="space-y-5">

                    {/* ═══ APPEARANCE ═══ */}
                    <SectionCard title="Appearance" icon={Monitor}>
                        <SettingRow
                            icon={isDark ? Moon : Sun}
                            label="Dark Mode"
                            description={isDark ? 'Currently using dark theme' : 'Currently using light theme'}
                        >
                            <ToggleSwitch enabled={isDark} onToggle={toggleTheme} />
                        </SettingRow>
                        <SettingRow
                            icon={Thermometer}
                            label="Temperature Unit"
                            description="Used across weather displays"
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
                            label="App Language"
                            description="Choose your preferred language"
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
                    <SectionCard title="Location" icon={MapPin}>
                        <SettingRow
                            icon={Globe}
                            label="Auto-Detect Location"
                            description="Use browser geolocation for weather & farming data"
                        >
                            <ToggleSwitch
                                enabled={settings.autoDetectLocation}
                                onToggle={() => updateSetting('autoDetectLocation', !settings.autoDetectLocation)}
                            />
                        </SettingRow>
                        <SettingRow
                            icon={MapPin}
                            label="Default Location"
                            description={settings.defaultLocation?.name || 'New Delhi, India'}
                        >
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                                {settings.defaultLocation?.name?.split(',')[0] || 'Delhi'}
                            </span>
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ SECURITY ═══ */}
                    <SectionCard title="Security" icon={Shield}>
                        <SettingRow
                            icon={Lock}
                            label="Change Password"
                            description="Update your account password"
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
                                                placeholder="Current Password"
                                                value={passwordData.current}
                                                onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                            />
                                        </div>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="New Password"
                                            value={passwordData.new}
                                            onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="Confirm New Password"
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
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                            <button
                                                onClick={handlePasswordChange}
                                                className="bg-emerald-600 text-white text-sm font-bold px-5 py-2 rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                            >
                                                <Save size={14} /> Update
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <SettingRow
                            icon={Shield}
                            label="Two-Factor Authentication"
                            description={settings.twoFactorEnabled ? 'Active — Extra layer of security' : 'Disabled — Enable for extra protection'}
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
                            label="Login Notifications"
                            description="Get email alerts for new logins"
                        >
                            <ToggleSwitch
                                enabled={settings.loginNotifications}
                                onToggle={() => updateSetting('loginNotifications', !settings.loginNotifications)}
                            />
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ DATA & PRIVACY ═══ */}
                    <SectionCard title="Data & Privacy" icon={Shield}>
                        <SettingRow
                            icon={Download}
                            label="Export My Data"
                            description="Download a copy of your records (JSON)"
                            onClick={() => {
                                const data = JSON.stringify({ user, plots: [], history: [] }, null, 2);
                                const blob = new Blob([data], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `krishyantra_data_${new Date().toISOString().split('T')[0]}.json`;
                                a.click();
                                showToast('Data export started!', 'success');
                            }}
                        />
                        <SettingRow
                            icon={Eye}
                            label="Permission Guide"
                            description="How we use Camera & Location"
                            onClick={() => showToast('We use Camera for Disease Detection & Location for Precision Farming. See Privacy Policy.', 'info')}
                        />
                    </SectionCard>

                    {/* ═══ NOTIFICATIONS ═══ */}
                    <SectionCard title="Notifications" icon={Bell}>
                        <SettingRow
                            icon={Bell}
                            label="Weather Alerts"
                            description="Get notified about severe weather"
                        >
                            <ToggleSwitch
                                enabled={settings.weatherAlerts}
                                onToggle={() => updateSetting('weatherAlerts', !settings.weatherAlerts)}
                            />
                        </SettingRow>
                        <SettingRow
                            icon={Bell}
                            label="Market Updates"
                            description="Crop price change notifications"
                        >
                            <ToggleSwitch
                                enabled={settings.marketUpdates}
                                onToggle={() => updateSetting('marketUpdates', !settings.marketUpdates)}
                            />
                        </SettingRow>
                        <SettingRow
                            icon={Bell}
                            label="Crop Reminders"
                            description="Seasonal farming reminders"
                        >
                            <ToggleSwitch
                                enabled={settings.cropReminders}
                                onToggle={() => updateSetting('cropReminders', !settings.cropReminders)}
                            />
                        </SettingRow>
                    </SectionCard>

                    {/* ═══ HELP & SUPPORT ═══ */}
                    <SectionCard title="Help & Support" icon={HelpCircle}>
                        <SettingRow
                            icon={MessageCircle}
                            label="Contact Support"
                            description="Get help from our team"
                            onClick={() => window.open('mailto:krishyantra2408@gmail.com', '_blank')}
                        />
                        <SettingRow
                            icon={FileText}
                            label="FAQ"
                            description="Frequently asked questions"
                            onClick={() => showToast('FAQ page coming soon!', 'info')}
                        />
                        <SettingRow
                            icon={ExternalLink}
                            label="Privacy Policy"
                            description="How we handle your data"
                            onClick={() => navigate('/privacy-policy')}
                        />
                        <SettingRow
                            icon={Smartphone}
                            label="App Version"
                            description="KrisYantra Web v1.0.0"
                        />
                    </SectionCard>

                    {/* ═══ DANGER ZONE ═══ */}
                    <SectionCard title="Advanced & Security" icon={RotateCcw}>
                        <SettingRow
                            icon={RotateCcw}
                            label="Reset All Settings"
                            description="Restore default preferences"
                            onClick={handleReset}
                            danger
                        />
                        <SettingRow
                            icon={Trash2}
                            label="Delete Account"
                            description="Permanently remove your account and data"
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
