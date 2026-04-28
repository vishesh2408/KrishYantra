import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Linking, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, LogOut, User, Mail, Shield, Camera, Settings, HelpCircle, ChevronRight, Edit2, History, Save, Trash2, X, Check } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { launchImageLibrary } from 'react-native-image-picker';
import { useToast } from '../context/ToastContext';

const ProfileScreen = ({ navigation, route }) => {
    const { user, logout, updateProfile } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const { translations } = useLanguage();
    const { showToast } = useToast();
    
    const t = translations?.profile || {};
    const footerTrans = translations?.dashboard?.footer || {};
    const isTab = route?.name === 'ProfileTab';

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [name, setName] = useState(user?.name || '');
    const [tempPhoto, setTempPhoto] = useState(null);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setTempPhoto(user.photo && user.photo !== 'no-photo.jpg' ? user.photo : null);
        }
    }, [user]);

    const handleImagePick = async () => {
        if (!isEditing) return;

        const result = await launchImageLibrary({
            mediaType: 'photo',
            includeBase64: true,
            maxWidth: 800,
            maxHeight: 800,
            quality: 0.6,
        });

        if (result.didCancel) return;
        if (result.errorCode) {
            showToast(t.pickFailed || "Failed to pick image", "error");
            return;
        }

        if (result.assets && result.assets[0]) {
            const asset = result.assets[0];
            const base64 = `data:${asset.type};base64,${asset.base64}`;
            setTempPhoto(base64);
        }
    };

    const handleImageDelete = () => {
        if (!isEditing) return;
        Alert.alert(
            t.deletePhoto || "Delete Photo",
            t.removePhotoMsg || "Remove your profile photo?",
            [
                { text: t.cancel || "Cancel", style: "cancel" },
                { text: t.remove || "Remove", style: "destructive", onPress: () => {
                    setTempPhoto(null);
                    showToast(t.photoRemoved || "Profile photo removed", "info");
                }}
            ]
        );
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await updateProfile({
                name: name,
                photo: tempPhoto || 'no-photo.jpg'
            });

            if (res.success) {
                showToast(t.updateSuccess || "Profile updated successfully", "success");
                setIsEditing(false);
            } else {
                showToast(res.error || t.updateFailed || "Update failed", "error");
            }
        } catch (err) {
            showToast(t.error || "Something went wrong", "error");
        } finally {
            setSaving(false);
        }
    };

    const MenuItem = ({ icon, label, onPress, color = colors.text }) => (
        <TouchableOpacity style={[styles.menuItem, { borderBottomColor: colors.border }]} onPress={onPress}>
            <View style={[styles.menuIconContainer, { backgroundColor: colors.inputBg }]}>
                {icon}
            </View>
            <Text style={[styles.menuLabel, { color }]}>{label}</Text>
            <ChevronRight size={20} color={colors.border} />
        </TouchableOpacity>
    );

    const handleBack = () => {
        if (isEditing) {
            setIsEditing(false);
            setName(user.name || '');
            setTempPhoto(user.photo && user.photo !== 'no-photo.jpg' ? user.photo : null);
            return;
        }
        if (isTab) {
            navigation.navigate('HomeTab');
        } else {
            navigation.goBack();
        }
    };

    const getTranslatedRole = (role) => {
        if (role === 'admin') return t.roleAdmin || 'Administrator';
        if (role === 'agronomist') return t.roleAgronomist || 'Agronomist';
        return t.roleFarmer || 'Farmer';
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={handleBack} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {isEditing ? (
                            <Text style={{ color: '#059669' }}>{t.editProfile || "Edit Profile"}</Text>
                        ) : (
                            <>
                                {t.title?.split(' ')[0] || "My"}{' '}
                                <Text style={{ color: '#059669' }}>{t.title?.split(' ').slice(1).join(' ') || "Profile"}</Text>
                            </>
                        )}
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{isEditing ? (t.updateDetails || "Update your personal details") : (t.subtitle || "Manage your account & preferences")}</Text>
                </View>
                {!isEditing && (
                    <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.inputBg }]} onPress={() => navigation.navigate('Settings')}>
                        <Settings size={22} color={colors.text} />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Profile Card */}
                <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
                    <View style={styles.avatarContainer}>
                        <TouchableOpacity 
                            onPress={handleImagePick} 
                            activeOpacity={isEditing ? 0.7 : 1}
                            style={[styles.avatar, { borderColor: isDark ? '#064E3B' : '#ECFDF5', overflow: 'hidden' }]}
                        >
                            {tempPhoto ? (
                                <Image source={{ uri: tempPhoto }} style={styles.avatarImg} />
                            ) : (
                                <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
                            )}
                            {isEditing && (
                                <View style={styles.avatarOverlay}>
                                    <Camera size={28} color="#FFF" />
                                </View>
                            )}
                        </TouchableOpacity>
                        
                        {isEditing && (
                            <View style={styles.editControls}>
                                {tempPhoto && (
                                    <TouchableOpacity 
                                        onPress={handleImageDelete}
                                        style={[styles.actionBadge, { backgroundColor: '#EF4444', borderColor: colors.surface }]}
                                    >
                                        <Trash2 size={12} color="#FFF" />
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity 
                                    onPress={handleImagePick}
                                    style={[styles.actionBadge, { backgroundColor: isDark ? '#334155' : '#0F172A', borderColor: colors.surface }]}
                                >
                                    <Camera size={12} color="#FFF" />
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                    
                    <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
                    <View style={[styles.roleBadge, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                        <Text style={{ color: isDark ? '#94A3B8' : '#475569', fontSize: 12, fontWeight: '700' }}>{getTranslatedRole(user?.role)}</Text>
                    </View>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
                    
                    {/* Action Buttons inside Card */}
                    <View style={styles.cardActions}>
                        {!isEditing ? (
                            <TouchableOpacity 
                                style={[styles.editButton, { borderColor: colors.primary }]}
                                onPress={() => setIsEditing(true)}
                            >
                                <Edit2 size={16} color={colors.primary} />
                                <Text style={[styles.editButtonText, { color: colors.primary }]}>{t.editProfile || "Edit Profile"}</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={styles.editingButtonsContainer}>
                                <TouchableOpacity 
                                    style={[styles.cancelButton, { backgroundColor: colors.inputBg }]}
                                    onPress={() => {
                                        setIsEditing(false);
                                        setTempPhoto(user.photo && user.photo !== 'no-photo.jpg' ? user.photo : null);
                                    }}
                                    disabled={saving}
                                >
                                    <X size={18} color={colors.textSecondary} />
                                    <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>{t.cancel || "Cancel"}</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity 
                                    style={[styles.saveButtonMain, { backgroundColor: colors.primary }]}
                                    onPress={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <ActivityIndicator size="small" color="#FFF" />
                                    ) : (
                                        <>
                                            <Check size={18} color="#FFF" />
                                            <Text style={styles.saveButtonText}>{t.saveChanges || "Save Changes"}</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>

                {/* Activity Menu Section */}
                {!isEditing && user?.role !== 'admin' && user?.role !== 'agronomist' && (
                    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t.sectionActivity || "Activity"}</Text>
                        <MenuItem
                            icon={<History size={20} color={colors.textSecondary} />}
                            label={t.myActivity || "My Activity History"}
                            onPress={() => navigation.navigate('History')}
                        />
                    </View>
                )}

                {/* Account Section - Only show when not editing for cleaner look */}
                {!isEditing && (
                    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t.sectionAccount || "Account"}</Text>
                        <MenuItem
                            icon={<User size={20} color={colors.textSecondary} />}
                            label={t.personalInfo || "Personal Information"}
                            onPress={() => setIsEditing(true)}
                        />
                        <MenuItem
                            icon={<Shield size={20} color={colors.textSecondary} />}
                            label={t.securityPrivacy || "Security & Privacy"}
                            onPress={() => navigation.navigate('SecurityPrivacy')}
                        />
                    </View>
                )}

                {/* Support Section */}
                {!isEditing && (
                    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t.sectionSupport || "Support"}</Text>
                        <MenuItem
                            icon={<HelpCircle size={20} color={colors.textSecondary} />}
                            label={t.faqPolicies || "FAQ & Policies"}
                            onPress={() => navigation.navigate('FAQ')}
                        />
                        <MenuItem
                            icon={<Mail size={20} color={colors.textSecondary} />}
                            label={t.contactSupport || "Contact Support"}
                            onPress={() => Linking.openURL('mailto:krishyantra2408@gmail.com')}
                        />
                    </View>
                )}

                {/* Logout */}
                {!isEditing && (
                    <TouchableOpacity style={[styles.logoutButton, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2', borderColor: isDark ? '#991b1b' : '#FECACA' }]} onPress={logout}>
                        <LogOut size={20} color="#EF4444" />
                        <Text style={[styles.logoutText, { color: '#EF4444' }]}>{t.logout || "Log Out"}</Text>
                    </TouchableOpacity>
                )}

                {!isEditing && (
                    <Text style={[styles.versionText, { color: colors.border }]}>
                        © {new Date().getFullYear()} {footerTrans.copyright || "KrishYantra. All rights reserved"}
                    </Text>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 8, borderRadius: 12 },
    headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 11, fontWeight: '600', marginTop: 1 },
    settingsButton: { padding: 8, borderRadius: 12 },
    scrollContent: { padding: 20 },
    profileCard: { alignItems: 'center', padding: 24, borderRadius: 32, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
    avatarContainer: { position: 'relative', marginBottom: 16 },
    avatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', borderWidth: 4 },
    avatarImg: { width: '100%', height: '100%', resizeMode: 'cover' },
    avatarText: { fontSize: 48, fontWeight: 'bold', color: '#FFF' },
    avatarOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
    editControls: { position: 'absolute', bottom: 2, right: 2, flexDirection: 'row', gap: 6 },
    actionBadge: { padding: 8, borderRadius: 20, borderWidth: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
    name: { fontSize: 26, fontWeight: '900', marginBottom: 6 },
    roleBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14, marginBottom: 10 },
    email: { fontSize: 15, fontWeight: '600', marginBottom: 24 },
    cardActions: { width: '100%', marginTop: 8 },
    editButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 14, borderWidth: 1.5 },
    editButtonText: { fontSize: 15, fontWeight: '800' },
    editingButtonsContainer: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
    cancelButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0' },
    cancelButtonText: { fontSize: 15, fontWeight: '800' },
    saveButtonMain: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 14, shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 },
    saveButtonText: { color: '#FFF', fontSize: 15, fontWeight: '900' },
    section: { borderRadius: 32, padding: 8, marginBottom: 24, borderWidth: 1 },
    sectionTitle: { fontSize: 12, fontWeight: '800', marginLeft: 16, marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1.5 },
    menuItem: { flexDirection: 'row', alignItems: 'center', padding: 18, borderBottomWidth: 1 },
    menuIconContainer: { width: 44, height: 44, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    menuLabel: { flex: 1, fontSize: 16, fontWeight: '700' },
    logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 22, borderRadius: 28, borderWidth: 1 },
    logoutText: { fontSize: 16, fontWeight: '900' },
    versionText: { textAlign: 'center', marginTop: 16, marginBottom: 32, fontSize: 12, fontWeight: '700', letterSpacing: 1 }
});

export default ProfileScreen;
