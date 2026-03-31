import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useTheme } from '../context/ThemeContext';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, StyleSheet, ActivityIndicator, Alert, SafeAreaView, KeyboardAvoidingView, Platform, Modal, TouchableWithoutFeedback } from 'react-native';
import { CheckCircle, XCircle, Edit3, Loader, MessageCircle, FileText, BarChart3, Search, Send, Menu, Leaf, User, LogOut, X } from 'lucide-react-native';
import expertService from '../services/expertService';
import { useToast } from '../context/ToastContext';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthContext from '../features/auth/context/AuthContext';
import SkeletonLoader from '../components/SkeletonLoader';

// Define API URL (adjust for Android Emulator)
const API_URL = 'http://10.0.2.2:5000/api';

const AgronomistDashboardScreen = ({ navigation }) => {
    // Auth
    const { user, token, logout } = useContext(AuthContext);
    const { colors, isDark } = useTheme();

    // Navigation State
    const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard' | 'queries' | 'reports'
    const [activeTab, setActiveTab] = useState('soil');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Data State
    const [pendingData, setPendingData] = useState({ soil: [], yield: [], fertilizer: [], disease: [] });
    const [queries, setQueries] = useState([]);

    // UI State
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [correctionValue, setCorrectionValue] = useState('');
    const [feedbackValue, setFeedbackValue] = useState('');
    const [replyText, setReplyText] = useState('');
    const [replyingToId, setReplyingToId] = useState(null);
    const { showToast } = useToast();

    const handleLogout = useCallback(() => {
        setIsMenuOpen(false);
        logout();
        navigation.replace('Login');
    }, [logout, navigation]);

    // Initial Load
    useEffect(() => {
        if (activeSection === 'dashboard') fetchDashboardData();
        if (activeSection === 'queries') fetchQueries();
    }, [activeSection]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const data = await expertService.getPendingReviews();
            setPendingData(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchQueries = async () => {
        setLoading(true);
        try {
            if (!token) return;
            const res = await axios.get(`${API_URL}/queries/pending`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setQueries(res.data.data);
        } catch (error) {
            console.error("Fetch Queries Error:", error);
            // Alert.alert('Error', 'Failed to load queries');
        } finally {
            setLoading(false);
        }
    };

    // --- DASHBOARD ACTIONS ---
    const handleReviewAction = async (type, id, status) => {
        setActionLoading(id);
        try {
            await expertService.submitReview({
                type,
                id,
                status,
                feedback: feedbackValue,
                correction: status === 'corrected' ? correctionValue : null
            });

            setPendingData(prev => ({
                ...prev,
                [type]: prev[type].filter(item => item._id !== id)
            }));
            setEditingId(null);
            setFeedbackValue('');
            setCorrectionValue('');
            showToast('Review submitted.', 'success');
        } catch (error) {
            showToast('Action failed.', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    // --- QUERY ACTIONS ---
    const handleAnswerQuery = async (id) => {
        if (!replyText.trim()) return;

        setActionLoading(id);
        try {
            await axios.put(`${API_URL}/queries/${id}/answer`,
                { answer: replyText },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setQueries(prev => prev.filter(q => q._id !== id));
            setReplyingToId(null);
            setReplyText('');
            showToast('Reply sent.', 'success');
        } catch (error) {
            showToast('Failed to send reply.', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    // --- RENDER FUNCTIONS ---

    const renderDashboardItem = (item) => {
        const isEditing = editingId === item._id;
        return (
            <View key={item._id} style={[styles.card, { backgroundColor: colors.surface, shadowColor: isDark ? '#000' : '#E2E8F0' }]}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.cardType, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5', color: '#10B981' }]}>{activeTab} Review</Text>
                    <Text style={[styles.cardDate, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.cardUser, { color: colors.textSecondary }]}>From: {item.userId?.name || 'User'}</Text>

                {/* Content Details */}
                <View style={styles.detailsContainer}>
                    {activeTab === 'soil' && (
                        <>
                            <Text style={[styles.detailText, { color: colors.text }]}>N-P-K: {item.nitrogen}-{item.phosphorus}-{item.potassium} | pH: {item.ph}</Text>
                            <Text style={[styles.aibadge, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#DCFCE7', color: isDark ? '#10B981' : '#15803D' }]}>AI: {item.cropRecommended}</Text>
                        </>
                    )}
                    {activeTab === 'yield' && (
                        <>
                            <Text style={[styles.detailText, { color: colors.text }]}>{item.crop} ({item.season}, {item.area} Ha)</Text>
                            <Text style={[styles.aibadge, { backgroundColor: isDark ? 'rgba(30, 64, 175, 0.2)' : '#DBEAFE', color: isDark ? '#60A5FA' : '#1E40AF' }]}>Yield: {item.predictedYield} Tons</Text>
                        </>
                    )}
                    {activeTab === 'fertilizer' && (
                        <>
                            <Text style={[styles.detailText, { color: colors.text }]}>{item.cropType} on {item.soilType}</Text>
                            <Text style={[styles.aibadge, { backgroundColor: isDark ? 'rgba(133, 77, 14, 0.2)' : '#FEF9C3', color: isDark ? '#FACC15' : '#854D0E' }]}>Rec: {item.fertilizerRecommended}</Text>
                        </>
                    )}
                    {activeTab === 'disease' && (
                        <>
                            {item.imagePath && (
                                <Image source={{ uri: `${API_URL.replace('/api', '')}/${item.imagePath.replace(/\\/g, '/')}` }} style={styles.diseaseImage} />
                            )}
                            <Text style={[styles.aibadge, { backgroundColor: isDark ? 'rgba(153, 27, 27, 0.2)' : '#FEE2E2', color: isDark ? '#F87171' : '#991B1B' }]}>{item.diseaseName} ({(item.confidence * 100).toFixed(0)}%)</Text>
                        </>
                    )}
                </View>

                {/* Edit Mode Inputs */}
                {isEditing && (
                    <View style={styles.editContainer}>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                            placeholder="Correction..."
                            placeholderTextColor={colors.textSecondary}
                            value={correctionValue}
                            onChangeText={setCorrectionValue}
                        />
                        <TextInput
                            style={[styles.input, { height: 60, backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                            placeholder="Feedback (Optional)..."
                            placeholderTextColor={colors.textSecondary}
                            value={feedbackValue}
                            onChangeText={setFeedbackValue}
                            multiline
                        />
                    </View>
                )}

                {/* Actions */}
                <View style={styles.actionRow}>
                    {!isEditing ? (
                        <>
                            <TouchableOpacity style={[styles.btn, styles.btnApprove]} onPress={() => handleReviewAction(activeTab, item._id, 'approved')}>
                                <CheckCircle size={16} color="#FFF" />
                                <Text style={styles.btnText}>Validate</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btn, styles.btnEdit]} onPress={() => setEditingId(item._id)}>
                                <Edit3 size={16} color="#FFF" />
                                <Text style={styles.btnText}>Correct</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btnIcon, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'transparent', borderRadius: 8 }]} onPress={() => handleReviewAction(activeTab, item._id, 'rejected')}>
                                <XCircle size={20} color="#EF4444" />
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity style={[styles.btn, styles.btnSubmit]} onPress={() => handleReviewAction(activeTab, item._id, 'corrected')}>
                                <Text style={styles.btnText}>Submit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.btnCancel} onPress={() => setEditingId(null)}>
                                <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>Cancel</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        );
    };

    const renderQueryItem = (item) => {
        const isReplying = replyingToId === item._id;
        return (
            <View key={item._id} style={[styles.card, { backgroundColor: colors.surface, shadowColor: isDark ? '#000' : '#E2E8F0' }]}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.cardType, { color: '#14B8A6', backgroundColor: isDark ? 'rgba(20, 184, 166, 0.2)' : '#CCFBF1' }]}>Farmer Query</Text>
                    <Text style={[styles.cardDate, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.queryUser, { color: colors.text }]}>{item.farmerId?.name || 'Farmer'}</Text>
                <Text style={[styles.queryText, { color: colors.textSecondary }]}>"{item.question}"</Text>

                {isReplying ? (
                    <View style={[styles.replyContainer, { borderTopColor: colors.border }]}>
                        <TextInput
                            style={[styles.replyInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                            placeholder="Type your answer..."
                            placeholderTextColor={colors.textSecondary}
                            value={replyText}
                            onChangeText={setReplyText}
                            multiline
                        />
                        <View style={styles.actionRow}>
                            <TouchableOpacity
                                style={[styles.btn, styles.btnApprove]}
                                onPress={() => handleAnswerQuery(item._id)}
                                disabled={actionLoading === item._id}
                            >
                                {actionLoading === item._id ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Send Reply</Text>}
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.btnCancel} onPress={() => { setReplyingToId(null); setReplyText(''); }}>
                                <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <TouchableOpacity style={[styles.btn, styles.btnReply]} onPress={() => setReplyingToId(item._id)}>
                        <MessageCircle size={16} color="#FFF" />
                        <Text style={styles.btnText}>Reply</Text>
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <View style={styles.logoSection}>
                    <View style={styles.logoIcon}>
                        <Leaf size={24} color="#FFF" />
                    </View>
                    <View>
                        <Text style={[styles.logoText, { color: colors.text }]}>
                            Krish<Text style={styles.logoTextAccent}>Yantra</Text>
                        </Text>
                        <Text style={[styles.logoSubText, { color: colors.textSecondary }]}>Expert Panel</Text>
                    </View>
                </View>

                <TouchableOpacity onPress={() => setIsMenuOpen(true)} style={[styles.menuButton, { backgroundColor: colors.inputBg }]}>
                    <Menu size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            {/* Side Menu Modal */}
            <Modal
                visible={isMenuOpen}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsMenuOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
                        <View style={styles.modalBackdrop} />
                    </TouchableWithoutFeedback>

                    <View style={[styles.sideMenu, { backgroundColor: colors.surface }]}>
                        <View style={styles.sideMenuHeader}>
                            <Text style={[styles.sideMenuTitle, { color: colors.text }]}>Menu</Text>
                            <TouchableOpacity onPress={() => setIsMenuOpen(false)} style={[styles.closeButton, { backgroundColor: colors.inputBg }]}>
                                <X size={24} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.menuItems}>
                            {user && (
                                <View style={[styles.userInfoContainer, { backgroundColor: colors.inputBg }]}>
                                    <View style={[styles.userAvatar, user.photo && user.photo !== 'no-photo.jpg' ? { backgroundColor: 'transparent', borderWidth: 0 } : {}]}>
                                        {user.photo && user.photo !== 'no-photo.jpg' ? (
                                            <Image source={{ uri: user.photo }} style={{ width: '100%', height: '100%', borderRadius: 999 }} resizeMode="cover" />
                                        ) : (
                                            <Text style={styles.avatarText}>{user.name?.charAt(0).toUpperCase()}</Text>
                                        )}
                                    </View>
                                    <View>
                                        <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
                                        <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user.email}</Text>
                                        <Text style={styles.userRole}>Agronomist</Text>
                                    </View>
                                </View>
                            )}

                            <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); navigation.navigate('Profile'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <User size={20} color={colors.text} />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>My Profile</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? '#450a0a' : '#FEE2E2' }]}>
                                    <LogOut size={20} color="#EF4444" />
                                </View>
                                <Text style={[styles.menuItemText, { color: '#EF4444' }]}>Logout</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Sub-Header Title */}
            <View style={styles.subHeader}>
                <Text style={[styles.subHeaderTitle, { color: colors.text }]}>
                    {activeSection === 'dashboard' ? 'Review Center' :
                        activeSection === 'queries' ? 'Farmer Queries' : 'My Reports'}
                </Text>
            </View>

            {/* Dashboard Sub-Tabs */}
            {activeSection === 'dashboard' && (
                <View style={styles.tabRow}>
                    {['soil', 'yield', 'fertilizer', 'disease'].map((tab, index) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.tab,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                                activeTab === tab && [styles.activeTab, { backgroundColor: colors.primary, borderColor: colors.primary }],
                                index === 3 && { marginRight: 0 }
                            ]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text
                                style={[styles.tabText, { color: colors.textSecondary }, activeTab === tab && styles.activeTabText]}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                            >
                                {tab.toUpperCase()}
                            </Text>
                            {pendingData[tab]?.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{pendingData[tab].length}</Text></View>}
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Main Content */}
            <View style={styles.content}>
                {loading ? (
                    <SkeletonLoader count={4} />
                ) : (
                    <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                        {activeSection === 'dashboard' && (
                            pendingData[activeTab]?.length > 0 ? pendingData[activeTab].map(renderDashboardItem) :
                                <View style={styles.emptyState}>
                                    <CheckCircle size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No pending items</Text>
                                </View>
                        )}

                        {activeSection === 'queries' && (
                            queries.length > 0 ? queries.map(renderQueryItem) :
                                <View style={styles.emptyState}>
                                    <Search size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No pending queries</Text>
                                </View>
                        )}

                        {activeSection === 'reports' && (
                            <View style={styles.emptyState}>
                                <FileText size={50} color={isDark ? colors.border : "#CBD5E1"} />
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Reports Feature Coming Soon</Text>
                                <Text style={{ fontSize: 12, color: colors.textSecondary, textAlign: 'center', maxWidth: 200, marginTop: 8 }}>Track your validation history and performance analytics here.</Text>
                            </View>
                        )}
                    </ScrollView>
                )}
            </View>

            {/* Bottom Navigation */}
            <View style={[styles.bottomNav, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                <TouchableOpacity style={styles.navItem} onPress={() => setActiveSection('dashboard')}>
                    <BarChart3 size={24} color={activeSection === 'dashboard' ? '#10B981' : '#94A3B8'} />
                    <Text style={[styles.navText, activeSection === 'dashboard' && styles.navTextActive]}>Dashboard</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => setActiveSection('queries')}>
                    <MessageCircle size={24} color={activeSection === 'queries' ? '#10B981' : '#94A3B8'} />
                    <Text style={[styles.navText, activeSection === 'queries' && styles.navTextActive]}>Queries</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => setActiveSection('reports')}>
                    <View style={styles.bottomNavProfile}>
                        {user && user.photo && user.photo !== 'no-photo.jpg' ? (
                            <Image source={{ uri: user.photo }} style={{ width: 24, height: 24, borderRadius: 12 }} />
                        ) : (
                            <User size={24} color={activeSection === 'reports' ? '#10B981' : '#94A3B8'} />
                        )}
                    </View>
                    <Text style={[styles.navText, activeSection === 'reports' && styles.navTextActive]}>Profile</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },

    // Header Styles
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        height: 70
    },
    logoSection: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoIcon: { backgroundColor: '#059669', padding: 6, borderRadius: 8, transform: [{ rotate: '12deg' }] },
    logoText: { fontSize: 18, fontWeight: '900', lineHeight: 22 },
    logoTextAccent: { color: '#059669' },
    logoSubText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
    menuButton: { padding: 8, borderRadius: 8 },

    // SubHeader
    subHeader: { paddingVertical: 12, paddingHorizontal: 16 },
    subHeaderTitle: { fontSize: 20, fontWeight: '800' },

    // Side Menu Styles
    modalOverlay: { width: '100%', height: '100%', flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', flexDirection: 'row', justifyContent: 'flex-end' },
    modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    sideMenu: { width: '85%', height: '100%', padding: 20, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, shadowColor: "#000", elevation: 10 },
    sideMenuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingTop: 10 },
    sideMenuTitle: { fontSize: 24, fontWeight: '800' },
    closeButton: { padding: 8, borderRadius: 12 },
    menuItems: { gap: 8 },
    userInfoContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20, padding: 12, borderRadius: 16 },
    userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
    userName: { fontSize: 16, fontWeight: 'bold' },
    userEmail: { fontSize: 12 },
    userRole: { fontSize: 11, color: '#059669', fontWeight: 'bold', textTransform: 'uppercase', marginTop: 2 },
    menuDivider: { height: 1, marginVertical: 8 },
    menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 12 },
    menuIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    menuItemText: { fontSize: 15, fontWeight: '600' },

    // Bottom Nav Profile
    bottomNavProfile: { marginBottom: 2 },

    tabRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 16, width: '100%', justifyContent: 'space-between' },
    tab: { flex: 1, flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 4, borderRadius: 20, marginRight: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    activeTab: {},
    tabText: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
    activeTabText: { color: '#FFF' },
    badge: { marginLeft: 4, backgroundColor: '#EF4444', borderRadius: 8, paddingHorizontal: 4 },
    badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },

    content: { flex: 1 },
    card: { marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 12, elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    cardType: { fontSize: 10, fontWeight: 'bold', padding: 4, borderRadius: 4, textTransform: 'uppercase' },
    cardDate: { fontSize: 10 },
    cardUser: { fontSize: 12, fontWeight: '600', marginBottom: 8 },

    detailsContainer: { marginBottom: 12 },
    detailText: { fontSize: 13, marginBottom: 4 },
    aibadge: { fontSize: 14, fontWeight: 'bold', padding: 8, borderRadius: 6, marginTop: 6, overflow: 'hidden' },
    diseaseImage: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },

    editContainer: { marginBottom: 12 },
    input: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 13 },

    actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
    btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, borderRadius: 8, gap: 6 },
    btnIcon: { padding: 10, justifyContent: 'center', alignItems: 'center' },
    btnApprove: { backgroundColor: '#10B981' },
    btnEdit: { backgroundColor: '#F59E0B' },
    btnSubmit: { backgroundColor: '#D97706' },
    btnReply: { backgroundColor: '#0F766E', marginTop: 10 },
    btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12, textTransform: 'uppercase' },

    btnCancel: { justifyContent: 'center', alignItems: 'center', padding: 10 },
    btnCancelText: { fontSize: 12, fontWeight: 'bold' },

    queryUser: { fontWeight: 'bold', fontSize: 14 },
    queryText: { fontSize: 15, marginVertical: 8, fontStyle: 'italic' },
    replyContainer: { marginTop: 10, borderTopWidth: 1, paddingTop: 10 },
    replyInput: { borderWidth: 1, borderRadius: 8, padding: 8, minHeight: 60, textAlignVertical: 'top', marginBottom: 8 },

    emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
    emptyText: { marginTop: 10, fontWeight: '600' },

    bottomNav: { flexDirection: 'row', paddingVertical: 10, borderTopWidth: 1 },
    navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    navText: { fontSize: 10, color: '#94A3B8', marginTop: 2, fontWeight: '600' },
    navTextActive: { color: '#10B981' }
});

export default AgronomistDashboardScreen;
