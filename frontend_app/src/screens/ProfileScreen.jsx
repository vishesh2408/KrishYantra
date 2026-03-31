import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, LogOut, User, Mail, Shield, Camera, Settings, HelpCircle, ChevronRight, Edit2, History } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ProfileScreen = ({ navigation, route }) => {
    const { user, logout } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const isTab = route?.name === 'ProfileTab';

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
        if (isTab) {
            navigation.navigate('HomeTab');
        } else {
            navigation.goBack();
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={handleBack} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Profile</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Manage your account & preferences</Text>
                </View>
                <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.inputBg }]} onPress={() => navigation.navigate('Settings')}>
                    <Settings size={22} color={colors.text} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Profile Card */}
                <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
                    <View style={styles.avatarContainer}>
                        <View style={[styles.avatar, { borderColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
                        </View>
                        <TouchableOpacity style={[styles.editBadge, { backgroundColor: isDark ? '#334155' : '#0F172A', borderColor: colors.surface }]}>
                            <Camera size={14} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                    <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
                    <View style={[styles.roleBadge, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
                        <Text style={{ color: isDark ? '#94A3B8' : '#475569', fontSize: 12, fontWeight: '700' }}>{user?.role || 'Farmer'}</Text>
                    </View>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
                </View>

                {/* Activity Menu Section */}
                {user?.role !== 'admin' && user?.role !== 'agronomist' && (
                    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Activity</Text>
                        <MenuItem
                            icon={<History size={20} color={colors.textSecondary} />}
                            label="My Activity History"
                            onPress={() => navigation.navigate('History')}
                        />
                    </View>
                )}

                {/* Account Section */}
                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Account</Text>
                    <MenuItem
                        icon={<User size={20} color={colors.textSecondary} />}
                        label="Personal Information"
                        onPress={() => { }}
                    />
                    <MenuItem
                        icon={<Shield size={20} color={colors.textSecondary} />}
                        label="Security & Privacy"
                        onPress={() => navigation.navigate('Settings')}
                    />
                </View>

                {/* Support Section */}
                <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Support</Text>
                    <MenuItem
                        icon={<HelpCircle size={20} color={colors.textSecondary} />}
                        label="Help & FAQ"
                        onPress={() => navigation.navigate('Settings')}
                    />
                </View>

                {/* Logout */}
                <TouchableOpacity style={[styles.logoutButton, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2', borderColor: isDark ? '#991b1b' : '#FECACA' }]} onPress={logout}>
                    <LogOut size={20} color="#EF4444" />
                    <Text style={[styles.logoutText, { color: '#EF4444' }]}>Log Out</Text>
                </TouchableOpacity>

                <Text style={[styles.versionText, { color: colors.border }]}>Version 1.0.0 • KrishYantra AI</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 8, borderRadius: 12 },
    headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 12, fontWeight: '600', marginTop: 2 },
    settingsButton: { padding: 8, borderRadius: 12 },
    scrollContent: { padding: 20 },
    profileCard: { alignItems: 'center', padding: 24, borderRadius: 24, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
    avatarContainer: { position: 'relative', marginBottom: 16 },
    avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', borderWidth: 4 },
    avatarText: { fontSize: 40, fontWeight: 'bold', color: '#FFF' },
    editBadge: { position: 'absolute', bottom: 0, right: 0, padding: 8, borderRadius: 20, borderWidth: 2 },
    name: { fontSize: 22, fontWeight: '900', marginBottom: 4 },
    roleBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 8 },
    email: { fontSize: 14, fontWeight: '600' },
    section: { borderRadius: 24, padding: 8, marginBottom: 24, borderWidth: 1 },
    sectionTitle: { fontSize: 13, fontWeight: '800', marginLeft: 16, marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
    menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    menuIconContainer: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    menuLabel: { flex: 1, fontSize: 16, fontWeight: '700' },
    logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 20, borderWidth: 1 },
    logoutText: { fontSize: 16, fontWeight: '900' },
    versionText: { textAlign: 'center', marginTop: 24, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }
});

export default ProfileScreen;
