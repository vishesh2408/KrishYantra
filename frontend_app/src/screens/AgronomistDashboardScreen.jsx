import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useTheme } from '../context/ThemeContext';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Modal, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle, XCircle, Edit3, Loader, MessageCircle, FileText, BarChart3, Search, Send, Menu, Leaf, User, LogOut, X, TrendingUp, Plus, Trash2, Activity, ChevronRight, ChevronLeft, Bug, FlaskConical, ArrowLeft, Clock } from 'lucide-react-native';
import expertService from '../services/expertService';
import { useToast } from '../context/ToastContext';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthContext from '../features/auth/context/AuthContext';
import SkeletonLoader from '../components/SkeletonLoader';
import { API_URL } from '../config';

const DashboardReviewCard = ({ item, activeTab, onReviewAction, actionLoading, API_URL, colors, isDark, styles }) => {
    const [feedback, setFeedback] = useState('');
    const [correction, setCorrection] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: isDark ? '#000' : '#E2E8F0' }]}>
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

            {/* Always visible Feedback Input */}
            <View style={{ marginBottom: 12 }}>
                <TextInput
                    style={[styles.input, { height: 60, backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, marginBottom: 0 }]}
                    placeholder="Expert Feedback..."
                    placeholderTextColor={colors.textSecondary + '80'}
                    value={feedback}
                    onChangeText={setFeedback}
                    multiline
                />
            </View>

            {/* Edit Mode Inputs */}
            {isEditing && (
                <View style={styles.editContainer}>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: '#FCD34D' }]}
                        placeholder="Enter correct value..."
                        placeholderTextColor={colors.textSecondary + '80'}
                        value={correction}
                        onChangeText={setCorrection}
                        autoFocus
                    />
                </View>
            )}

            {/* Actions */}
            <View style={styles.actionRow}>
                {!isEditing ? (
                    <>
                        <TouchableOpacity style={[styles.btn, styles.btnApprove]} onPress={() => onReviewAction(activeTab, item._id, 'approved', feedback, null)} disabled={actionLoading === item._id}>
                            {actionLoading === item._id ? <ActivityIndicator color="#FFF" size="small" /> : (
                                <>
                                    <CheckCircle size={16} color="#FFF" />
                                    <Text style={styles.btnText}>Validate</Text>
                                </>
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.btn, styles.btnEdit]} onPress={() => setIsEditing(true)}>
                            <Edit3 size={16} color="#FFF" />
                            <Text style={styles.btnText}>Correct</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.btnIcon, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'transparent', borderRadius: 8 }]} onPress={() => onReviewAction(activeTab, item._id, 'rejected', feedback, null)} disabled={actionLoading === item._id}>
                            <XCircle size={20} color="#EF4444" />
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity style={[styles.btn, styles.btnSubmit]} onPress={() => {
                            onReviewAction(activeTab, item._id, 'corrected', feedback, correction);
                            setIsEditing(false);
                        }} disabled={!correction || actionLoading === item._id}>
                            {actionLoading === item._id ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.btnText}>Submit Fix</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.btnCancel} onPress={() => setIsEditing(false)}>
                            <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>Cancel</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </View>
    );
};

const AgronomistDashboardScreenRoot = ({ navigation }) => {
    // Auth
    const { user, token, logout } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const styles = React.useMemo(() => createStyles(colors, isDark), [colors, isDark]);

    // Navigation State
    const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard' | 'queries' | 'reports'
    const [activeTab, setActiveTab] = useState('soil');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Data State
    const [pendingData, setPendingData] = useState({ soil: [], yield: [], fertilizer: [], disease: [] });
    const [queries, setQueries] = useState([]);
    const [answeredQueries, setAnsweredQueries] = useState([]);
    const [queryTab, setQueryTab] = useState('pending'); // 'pending' | 'answered'
    const [verifiedQueries, setVerifiedQueries] = useState([]);
    const [newVerifiedQuery, setNewVerifiedQuery] = useState({ question: '', answer: '', category: 'general', trendScore: 50 });
    const [isAddVerifiedOpen, setIsAddVerifiedOpen] = useState(false);
    const [expertStats, setExpertStats] = useState({ totalValidations: 0, verifiedContributions: 0, accuracyRate: 0, lastAudit: 'N/A' });

    // UI State
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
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
        if (activeSection === 'verified') fetchVerifiedQueries();
        if (activeSection === 'reports') fetchExpertStats();
    }, [activeSection]);

    const fetchExpertStats = async () => {
        setLoading(true);
        try {
            const data = await expertService.getExpertStats();
            setExpertStats(data);
        } catch (error) {
            console.error("Fetch Expert Stats Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchVerifiedQueries = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}/verified-queries`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVerifiedQueries(res.data.data);
        } catch (error) {
            console.error("Fetch Verified Error:", error);
        } finally {
            setLoading(false);
        }
    };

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
            const pdRes = await axios.get(`${API_URL}/queries/pending`, { headers: { Authorization: `Bearer ${token}` } });
            setQueries(pdRes.data.data);
            
            const ansRes = await axios.get(`${API_URL}/queries/answered`, { headers: { Authorization: `Bearer ${token}` } });
            setAnsweredQueries(ansRes.data.data);
        } catch (error) {
            console.error("Fetch Queries Error:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- DASHBOARD ACTIONS ---
    const handleReviewAction = async (type, id, status, feedbackParam, correctionParam) => {
        setActionLoading(id);
        try {
            await expertService.submitReview({
                type,
                id,
                status,
                feedback: feedbackParam,
                correction: status === 'corrected' ? correctionParam : null
            });

            setPendingData(prev => ({
                ...prev,
                [type]: prev[type].filter(item => item._id !== id)
            }));
            showToast('Review submitted.', 'success');
        } catch (error) {
            showToast('Action failed.', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    // --- QUERY ACTIONS ---
    const handleAnswerQuery = async (id, isEditing = false) => {
        if (!replyText.trim()) return;

        setActionLoading(id);
        try {
            const res = await axios.put(`${API_URL}/queries/${id}/answer`,
                { answer: replyText },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (isEditing) {
                setAnsweredQueries(prev => prev.map(q => q._id === id ? res.data.data : q));
                showToast('Reply updated.', 'success');
            } else {
                setQueries(prev => prev.filter(q => q._id !== id));
                setAnsweredQueries(prev => [res.data.data, ...prev]);
                showToast('Reply sent.', 'success');
            }

            setReplyingToId(null);
            setReplyText('');
        } catch (error) {
            showToast('Failed to send reply.', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteAnswer = async (id) => {
        Alert.alert("Undo Reply", "Are you sure you want to delete your response? This will put the query back into the pending queue.", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        const res = await axios.delete(`${API_URL}/queries/${id}/answer`, { headers: { Authorization: `Bearer ${token}` } });
                        setAnsweredQueries(prev => prev.filter(q => q._id !== id));
                        setQueries(prev => [...prev, res.data.data]);
                        showToast('Reply deleted.', 'info');
                    } catch (error) { showToast('Failed to delete reply.', 'error'); }
                }
            }
        ]);
    };

    const handleSaveVerifiedQuery = async () => {
        if (!newVerifiedQuery.question || !newVerifiedQuery.answer) {
            showToast('Question and Answer required.', 'error');
            return;
        }

        setActionLoading('save_verified');
        try {
            const res = await axios.post(`${API_URL}/verified-queries`, newVerifiedQuery, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVerifiedQueries(prev => [res.data.data, ...prev]);
            setNewVerifiedQuery({ question: '', answer: '', category: 'general', trendScore: 50 });
            setIsAddVerifiedOpen(false);
            showToast('Global Query Added.', 'success');
        } catch (error) {
            showToast('Failed to add query.', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteVerifiedQuery = async (id) => {
        Alert.alert("Confirm", "Delete this verified query?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await axios.delete(`${API_URL}/verified-queries/${id}`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        setVerifiedQueries(prev => prev.filter(q => q._id !== id));
                        showToast('Query Deleted.', 'success');
                    } catch (error) { showToast('Failed to delete query.', 'error'); }
                }
            }
        ]);
    };

    // --- RENDER FUNCTIONS ---

    const renderQueryItem = (item) => {
        const isReplying = replyingToId === item._id;
        const isAnswered = queryTab === 'answered';

        return (
            <View key={item._id} style={[styles.card, { backgroundColor: colors.surface, shadowColor: isDark ? '#000' : '#E2E8F0' }]}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.cardType, { color: '#14B8A6', backgroundColor: isDark ? 'rgba(20, 184, 166, 0.2)' : '#CCFBF1' }]}>{isAnswered ? 'Answered Query' : 'Farmer Query'}</Text>
                    <Text style={[styles.cardDate, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.queryUser, { color: colors.text }]}>{item.farmerId?.name || 'Farmer'}</Text>
                <Text style={[styles.queryText, { color: colors.textSecondary }]}>"{item.question}"</Text>

                {isAnswered && !isReplying && (
                    <View style={{ backgroundColor: isDark ? '#064E3B' : '#ECFDF5', padding: 12, borderRadius: 12, marginTop: 8, marginBottom: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                            <CheckCircle size={14} color="#10B981" />
                            <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#10B981', textTransform: 'uppercase' }}>Your Reply</Text>
                        </View>
                        <Text style={{ fontSize: 14, color: isDark ? '#FFF' : '#047857', fontWeight: '600' }}>{item.answer}</Text>
                    </View>
                )}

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
                                onPress={() => handleAnswerQuery(item._id, isAnswered)}
                                disabled={actionLoading === item._id}
                            >
                                {actionLoading === item._id ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>{isAnswered ? 'Save Edit' : 'Send Reply'}</Text>}
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.btnCancel} onPress={() => { setReplyingToId(null); setReplyText(''); }}>
                                <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.actionRow}>
                        {isAnswered ? (
                            <>
                                <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary, flex: 1 }]} onPress={() => { setReplyText(item.answer || ''); setReplyingToId(item._id); }}>
                                    <Edit3 size={16} color="#FFF" />
                                    <Text style={styles.btnText}>Edit Reply</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.btnIcon, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2', borderRadius: 8, flex: 0, paddingHorizontal: 12 }]} onPress={() => handleDeleteAnswer(item._id)}>
                                    <Trash2 size={18} color="#EF4444" />
                                </TouchableOpacity>
                            </>
                        ) : (
                            <TouchableOpacity style={[styles.btn, styles.btnReply]} onPress={() => setReplyingToId(item._id)}>
                                <MessageCircle size={16} color="#FFF" />
                                <Text style={styles.btnText}>Reply</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        );
    };

    const renderVerifiedItem = (item) => (
        <View key={item._id} style={[styles.card, { backgroundColor: colors.surface, shadowColor: isDark ? '#000' : '#E2E8F0' }]}>
            <View style={styles.cardHeader}>
                <Text style={[styles.cardType, { color: colors.primary, backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : colors.primary + '15' }]}>{item.category || 'Global 研究'}</Text>
                <Text style={[styles.cardDate, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={[styles.userName, { color: colors.text, fontSize: 16, marginBottom: 4 }]}>{item.question}</Text>
            <Text style={[styles.queryText, { color: colors.textSecondary, marginBottom: 12 }]} numberOfLines={2}>{item.answer}</Text>
            
            <View style={styles.actionRow}>
                <View style={[styles.aibadge, { flex: 0, paddingVertical: 4, paddingHorizontal: 10, marginTop: 0, backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                    <Text style={{ color: '#10B981', fontSize: 10, fontWeight: 'bold' }}>Trending Score: {item.trendScore || 0}</Text>
                </View>
                <TouchableOpacity 
                    style={{ marginLeft: 'auto', padding: 8 }} 
                    onPress={() => handleDeleteVerifiedQuery(item._id)}
                >
                    <Trash2 size={18} color="#EF4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    {activeSection !== 'dashboard' && (
                        <TouchableOpacity onPress={() => {
                            if (activeSection === 'reports') setActiveSection('verified');
                            else if (activeSection === 'verified') setActiveSection('queries');
                            else if (activeSection === 'queries') setActiveSection('dashboard');
                        }} style={{ padding: 10, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F1F5F9', borderRadius: 12, marginRight: 4 }}>
                            <ChevronLeft size={24} color={colors.text} />
                        </TouchableOpacity>
                    )}
                    <Text style={[styles.subHeaderTitle, { color: colors.text, fontSize: 20 }]}>
                        {activeSection === 'dashboard' ? 'Review Center' :
                         activeSection === 'queries' ? 'Farmer Queries' : 
                         activeSection === 'verified' ? 'Chatbot Trending Research' : 'My Reports'}
                    </Text>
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
                            pendingData[activeTab]?.length > 0 ? pendingData[activeTab].map(item => (
                                <DashboardReviewCard 
                                    key={item._id}
                                    item={item}
                                    activeTab={activeTab}
                                    onReviewAction={handleReviewAction}
                                    actionLoading={actionLoading}
                                    API_URL={API_URL}
                                    colors={colors}
                                    isDark={isDark}
                                    styles={styles}
                                />
                            )) :
                                <View style={styles.emptyState}>
                                    <CheckCircle size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No pending items</Text>
                                </View>
                        )}

                        {activeSection === 'queries' && (
                            <View>
                                <View style={[styles.tabRow, { paddingHorizontal: 16, marginTop: 10 }]}>
                                    <TouchableOpacity style={[styles.tab, { flex: 1, backgroundColor: colors.surface, borderColor: colors.border }, queryTab === 'pending' && [styles.activeTab, { backgroundColor: colors.primary, borderColor: colors.primary }]]} onPress={() => setQueryTab('pending')}>
                                        <Text style={[styles.tabText, { color: colors.textSecondary }, queryTab === 'pending' && styles.activeTabText]}>Pending</Text>
                                        {queries.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{queries.length}</Text></View>}
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.tab, { flex: 1, backgroundColor: colors.surface, borderColor: colors.border, marginRight: 0 }, queryTab === 'answered' && [styles.activeTab, { backgroundColor: colors.primary, borderColor: colors.primary }]]} onPress={() => setQueryTab('answered')}>
                                        <Text style={[styles.tabText, { color: colors.textSecondary }, queryTab === 'answered' && styles.activeTabText]}>Answered</Text>
                                    </TouchableOpacity>
                                </View>

                                {queryTab === 'pending' ? (
                                    queries.length > 0 ? queries.map(renderQueryItem) :
                                        <View style={styles.emptyState}>
                                            <Search size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No pending queries</Text>
                                        </View>
                                ) : (
                                    answeredQueries.length > 0 ? answeredQueries.map(renderQueryItem) :
                                        <View style={styles.emptyState}>
                                            <CheckCircle size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>You haven't answered any queries yet.</Text>
                                        </View>
                                )}
                            </View>
                        )}

                        {activeSection === 'verified' && (
                            <View>
                                <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
                                    <View style={{ backgroundColor: isDark ? '#064E3B' : '#ECFDF5', padding: 16, borderRadius: 16, marginBottom: 16 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <View>
                                                <Text style={{ color: isDark ? '#FFF' : '#065F46', fontWeight: 'bold', fontSize: 16 }}>Verified Chatbot Research</Text>
                                                <Text style={{ color: isDark ? '#A7F3D0' : '#047857', fontSize: 11 }}>Contribute to global AI knowledge base.</Text>
                                            </View>
                                            <TouchableOpacity 
                                                onPress={() => setIsAddVerifiedOpen(!isAddVerifiedOpen)}
                                                style={{ backgroundColor: colors.primary, padding: 8, borderRadius: 12 }}
                                            >
                                                {isAddVerifiedOpen ? <X size={20} color="#FFF" /> : <Plus size={20} color="#FFF" />}
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {isAddVerifiedOpen && (
                                        <View style={[styles.card, { marginTop: 0, marginBottom: 16 }]}>
                                            <TextInput
                                                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                placeholder="Global Question"
                                                placeholderTextColor={colors.textSecondary}
                                                value={newVerifiedQuery.question}
                                                onChangeText={t => setNewVerifiedQuery({ ...newVerifiedQuery, question: t })}
                                            />
                                            <TextInput
                                                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, height: 80 }]}
                                                placeholder="Expert Answer"
                                                placeholderTextColor={colors.textSecondary}
                                                value={newVerifiedQuery.answer}
                                                onChangeText={t => setNewVerifiedQuery({ ...newVerifiedQuery, answer: t })}
                                                multiline
                                            />
                                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                                <TextInput
                                                    style={[styles.input, { flex: 1, backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                    placeholder="Trend Score (0-100)"
                                                    keyboardType="numeric"
                                                    value={newVerifiedQuery.trendScore.toString()}
                                                    onChangeText={t => setNewVerifiedQuery({ ...newVerifiedQuery, trendScore: parseInt(t) || 0 })}
                                                />
                                            </View>
                                            <TouchableOpacity 
                                                style={[styles.btn, styles.btnApprove, { marginTop: 8 }]} 
                                                onPress={handleSaveVerifiedQuery}
                                            >
                                                <Text style={styles.btnText}>Add to Chatbot</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>

                                {verifiedQueries.length > 0 ? verifiedQueries.map(renderVerifiedItem) :
                                    <View style={styles.emptyState}>
                                        <TrendingUp size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No verified queries</Text>
                                    </View>
                                }
                            </View>
                        )}

                        {activeSection === 'reports' && (
                            <View style={styles.scrollContent}>
                                <View style={styles.tabHeader}>
                                    <Text style={styles.subHeaderTitle}>Performance Pulse</Text>
                                    <View style={styles.aiBadge}>
                                        <TrendingUp size={12} color="#FFF" />
                                        <Text style={styles.aiBadgeText}>LIVE Insigthts</Text>
                                    </View>
                                </View>

                                {/* Stats Overview */}
                                <View style={styles.grid}>
                                    <View style={[styles.statCard, { borderLeftColor: '#10B981', borderLeftWidth: 4 }]}>
                                        <Text style={styles.statLabel}>Validated</Text>
                                        <Text style={styles.statValue}>{expertStats.totalValidations}</Text>
                                        <Text style={styles.metricLabel}>Total Queries</Text>
                                    </View>
                                    <View style={[styles.statCard, { borderLeftColor: '#3B82F6', borderLeftWidth: 4 }]}>
                                        <Text style={styles.statLabel}>Accuracy</Text>
                                        <Text style={styles.statValue}>{expertStats.accuracyRate}%</Text>
                                        <Text style={styles.metricLabel}>Model Alignment</Text>
                                    </View>
                                </View>

                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Recent Industry Activity</Text>
                                </View>

                                {expertStats.recentActivities && expertStats.recentActivities.length > 0 ? (
                                    expertStats.recentActivities.map((activity, index) => (
                                        <View key={index} style={styles.reportItem}>
                                            <View style={[styles.reportIcon, { backgroundColor: activity.type === 'Soil Analysis' ? '#10B98120' : activity.type === 'Yield Forecast' ? '#3B82F620' : '#8B5CF620' }]}>
                                                {activity.type === 'Soil Analysis' ? <FlaskConical color="#10B981" size={24} /> : activity.type === 'Yield Forecast' ? <TrendingUp color="#3B82F6" size={24} /> : <Bug color="#8B5CF6" size={24} />}
                                            </View>
                                            <View style={styles.reportContent}>
                                                <Text style={styles.reportTitle}>{activity.title}</Text>
                                                <Text style={styles.reportDesc} numberOfLines={2}>{activity.desc || "Verified technical parameters and provided corrective guidance."}</Text>
                                                <Text style={styles.reportDate}>{new Date(activity.date).toLocaleDateString()} • Verified</Text>
                                            </View>
                                        </View>
                                    ))
                                ) : (
                                    <View style={styles.warningBox}>
                                        <Text style={styles.warningText}>No recent validation activity recorded. Start validating pending queries to generate insights.</Text>
                                    </View>
                                )}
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

                <TouchableOpacity style={styles.navItem} onPress={() => setActiveSection('verified')}>
                    <TrendingUp size={24} color={activeSection === 'verified' ? '#10B981' : '#94A3B8'} />
                    <Text style={[styles.navText, activeSection === 'verified' && styles.navTextActive]}>Trend Q&A</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => setActiveSection('reports')}>
                    <FileText size={24} color={activeSection === 'reports' ? '#10B981' : '#94A3B8'} />
                    <Text style={[styles.navText, activeSection === 'reports' && styles.navTextActive]}>Reports</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
                    <View style={styles.bottomNavProfile}>
                        {user && user.photo && user.photo !== 'no-photo.jpg' ? (
                            <Image source={{ uri: user.photo }} style={{ width: 24, height: 24, borderRadius: 12 }} />
                        ) : (
                            <User size={24} color="#94A3B8" />
                        )}
                    </View>
                    <Text style={styles.navText}>Profile</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
};

const createStyles = (colors, isDark) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    // Header Styles
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        height: 70
    },
    logoSection: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoIcon: { backgroundColor: '#059669', padding: 6, borderRadius: 8 },
    logoText: { fontSize: 18, fontWeight: '900', color: colors.text, lineHeight: 22 },
    logoTextAccent: { color: '#059669' },
    logoSubText: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
    menuButton: { padding: 8, borderRadius: 8, backgroundColor: colors.inputBg },

    // SubHeader
    subHeader: { paddingVertical: 12, paddingHorizontal: 16 },
    subHeaderTitle: { fontSize: 20, fontWeight: '800', color: colors.text },

    // Side Menu Styles
    modalOverlay: { width: '100%', height: '100%', flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', flexDirection: 'row', justifyContent: 'flex-end' },
    modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    sideMenu: { width: '85%', backgroundColor: colors.surface, height: '100%', padding: 20, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, shadowColor: "#000", elevation: 10 },
    sideMenuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingTop: 10 },
    sideMenuTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
    closeButton: { padding: 8, backgroundColor: colors.inputBg, borderRadius: 12 },
    menuItems: { gap: 8 },
    userInfoContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20, padding: 12, backgroundColor: colors.inputBg, borderRadius: 16 },
    userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
    userName: { fontSize: 16, fontWeight: 'bold', color: colors.text },
    userEmail: { fontSize: 12, color: colors.textSecondary },
    userRole: { fontSize: 11, color: '#059669', fontWeight: 'bold', textTransform: 'uppercase', marginTop: 2 },
    menuDivider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
    menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 12 },
    menuIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    menuItemText: { fontSize: 15, fontWeight: '600', color: colors.text },

    // Bottom Nav Profile
    bottomNavProfile: { marginBottom: 2 },

    tabRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 16, width: '100%', justifyContent: 'space-between' },
    tab: { flex: 1, flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 4, borderRadius: 20, marginRight: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderColor: colors.border },
    activeTab: { backgroundColor: colors.primary, borderColor: colors.primary },
    tabText: { fontSize: 10, fontWeight: '700', textAlign: 'center', color: colors.textSecondary },
    activeTabText: { color: '#FFF' },
    badge: { marginLeft: 4, backgroundColor: '#EF4444', borderRadius: 8, paddingHorizontal: 4 },
    badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },

    content: { flex: 1 },
    card: { marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 12, elevation: 2, backgroundColor: colors.surface },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    cardType: { fontSize: 10, fontWeight: 'bold', padding: 4, borderRadius: 4, textTransform: 'uppercase' },
    cardDate: { fontSize: 10, color: colors.textSecondary },
    cardUser: { fontSize: 12, fontWeight: '600', marginBottom: 8, color: colors.textSecondary },

    detailsContainer: { marginBottom: 12 },
    detailText: { fontSize: 13, marginBottom: 4, color: colors.text },
    aibadge: { fontSize: 14, fontWeight: 'bold', padding: 8, borderRadius: 6, marginTop: 6, overflow: 'hidden' },
    diseaseImage: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },

    editContainer: { marginBottom: 12 },
    input: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 13, backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border },

    actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
    btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, borderRadius: 8, gap: 6 },
    btnIcon: { padding: 10, justifyContent: 'center', alignItems: 'center' },
    btnApprove: { backgroundColor: '#10B981' },
    btnEdit: { backgroundColor: '#F59E0B' },
    btnSubmit: { backgroundColor: '#D97706' },
    btnReply: { backgroundColor: '#0F766E', marginTop: 10 },
    btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12, textTransform: 'uppercase' },

    btnCancel: { justifyContent: 'center', alignItems: 'center', padding: 10 },
    btnCancelText: { fontSize: 12, fontWeight: 'bold', color: colors.textSecondary },

    queryUser: { fontWeight: 'bold', fontSize: 14, color: colors.text },
    queryText: { fontSize: 15, marginVertical: 8, fontStyle: 'italic', color: colors.textSecondary },
    replyContainer: { marginTop: 10, borderTopWidth: 1, paddingTop: 10, borderTopColor: colors.border },
    replyInput: { borderWidth: 1, borderRadius: 8, padding: 8, minHeight: 60, textAlignVertical: 'top', marginBottom: 8, backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border },

    emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
    emptyText: { marginTop: 10, fontWeight: '600', color: colors.textSecondary },

    // Reports Styles
    scrollContent: { paddingBottom: 20 },
    tabHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingHorizontal: 16 },
    aiBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    aiBadgeText: { fontSize: 10, fontWeight: '900', color: '#FFF', textTransform: 'uppercase', letterSpacing: 1 },
    grid: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 24, paddingHorizontal: 16 },
    statCard: { flex: 1, backgroundColor: colors.surface, padding: 16, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
    statLabel: { fontSize: 10, fontWeight: 'bold', color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4 },
    statValue: { fontSize: 24, fontWeight: '900', color: colors.text },
    metricLabel: { fontSize: 9, color: colors.textSecondary, marginTop: 4 },
    sectionHeader: { marginBottom: 16, paddingHorizontal: 16 },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
    reportItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 16, borderRadius: 20, marginBottom: 12, elevation: 1, marginHorizontal: 16 },
    reportIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    reportContent: { flex: 1 },
    reportTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2, color: colors.text },
    reportDesc: { fontSize: 12, lineHeight: 18, color: colors.textSecondary },
    reportDate: { fontSize: 10, color: '#10B981', fontWeight: 'bold', marginTop: 4, textTransform: 'uppercase' },
    warningBox: { backgroundColor: colors.inputBg, borderStyle: 'dashed', borderWidth: 1, borderColor: colors.border, padding: 16, borderRadius: 16, marginHorizontal: 16 },
    warningText: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', fontStyle: 'italic' },

    bottomNav: { flexDirection: 'row', paddingVertical: 10, borderTopWidth: 1, backgroundColor: colors.surface, borderTopColor: colors.border },
    navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    navText: { fontSize: 10, color: '#94A3B8', marginTop: 2, fontWeight: '600' },
    navTextActive: { color: '#10B981' }
});

export default AgronomistDashboardScreenRoot;
