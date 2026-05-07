import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useTheme } from '../context/ThemeContext';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Modal, TouchableWithoutFeedback, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle, Edit3, Loader, MessageCircle, FileText, BarChart3, Search, Send, Menu, Leaf, User, LogOut, X, TrendingUp, Plus, Trash2, Activity, ChevronRight, ChevronLeft, Bug, FlaskConical, ArrowLeft, Clock, Sun, Moon, Settings } from 'lucide-react-native';
import expertService from '../services/expertService';
import { useToast } from '../context/ToastContext';
import client from '../services/apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthContext from '../features/auth/context/AuthContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import SkeletonLoader from '../components/SkeletonLoader';
import { API_URL, ENV } from '../config';

const DashboardReviewCard = ({ item, activeTab, onReviewAction, actionLoading, colors, isDark, styles }) => {
    const [feedback, setFeedback] = useState(item.agronomistFeedback || '');
    const [correction, setCorrection] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const currentStatus = item.validationStatus || item.reviewStatus;
    const isValidated = currentStatus === 'approved' || currentStatus === 'corrected';

    const formatDateTime = (dateStr) => {
        if (!dateStr) return 'N/A';
        const d = new Date(dateStr);
        return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase()}`;
    };

    return (
        <View style={[styles.card, {
            backgroundColor: colors.surface,
            shadowColor: isDark ? '#000' : '#64748B',
            borderLeftWidth: !isValidated ? 3 : 0,
            borderLeftColor: '#10B981',
            elevation: 3,
            marginBottom: 16
        }]}>
            <View style={styles.cardHeader}>
                <View>
                    <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 6 }}>
                        <Text style={{ color: '#10B981', fontWeight: '800', fontSize: 10 }}>{activeTab.toUpperCase()} REVIEW</Text>
                    </View>
                    <Text style={{ color: colors.textSecondary, fontSize: 11 }}>From: <Text style={{ color: colors.text, fontWeight: '700' }}>{item.userId?.name || 'User'}</Text></Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 10, marginTop: 2 }}>
                        Predicted: {formatDateTime(item.createdAt)}
                    </Text>
                    {item.reviewedAt && (
                        <Text style={{ color: '#10B981', fontSize: 10, fontWeight: '700', marginTop: 1 }}>
                            Validated: {formatDateTime(item.reviewedAt)}
                        </Text>
                    )}
                </View>
            </View>

            {/* Content Details */}
            <View style={{ backgroundColor: isDark ? 'rgba(0,0,0,0.1)' : '#F8FAFC', borderRadius: 10, padding: 12, marginVertical: 12, borderBottomWidth: 1, borderBottomColor: isDark ? '#334155' : '#F1F5F9' }}>
                {activeTab === 'crop' && (
                    <>
                        <View style={{ flexDirection: 'row', gap: 20, marginBottom: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>N-P-K: <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.nitrogen}-{item.phosphorus}-{item.potassium}</Text></Text>
                            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>pH: <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.ph}</Text></Text>
                        </View>
                        <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 12 }}>Rainfall: <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.rainfall}mm</Text></Text>

                        <View style={{ borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#E2E8F0', paddingTop: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>AI SUGGESTS</Text>
                            <Text style={{ color: '#059669', fontWeight: '900', fontSize: 18, marginTop: 2 }}>{item.cropRecommended}</Text>
                        </View>
                    </>
                )}
                {activeTab === 'yield' && (
                    <>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{item.crop} ({item.season})</Text>
                            <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.area} Ha</Text>
                        </View>
                        <View style={{ borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#E2E8F0', paddingTop: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>PREDICTED YIELD</Text>
                            <Text style={{ color: '#2563EB', fontWeight: '900', fontSize: 18, marginTop: 2 }}>{item.predictedYield} Tons</Text>
                        </View>
                    </>
                )}
                {activeTab === 'fertilizer' && (
                    <>
                        <View style={{ flexDirection: 'row', gap: 20, marginBottom: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Soil: <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.soilType}</Text></Text>
                            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Crop: <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.cropType}</Text></Text>
                        </View>
                        <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 12 }}>N-P-K: <Text style={{ color: colors.text, fontWeight: 'bold' }}>{item.nitrogen}-{item.phosphorus}-{item.potassium}</Text></Text>
                        <View style={{ borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#E2E8F0', paddingTop: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>RECOMMENDED</Text>
                            <Text style={{ color: '#D97706', fontWeight: '900', fontSize: 16, marginTop: 2 }}>{item.fertilizerRecommended}</Text>
                        </View>
                    </>
                )}
                {activeTab === 'disease' && (
                    <>
                        {item.imagePath && (
                            <Image source={{ uri: `${API_URL.replace('/api', '')}/${item.imagePath.replace(/\\/g, '/')}` }} style={{ width: '100%', height: 160, borderRadius: 8, marginBottom: 10 }} />
                        )}
                        <View style={{ borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#E2E8F0', paddingTop: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>AI DIAGNOSIS</Text>
                            <Text style={{ color: '#DC2626', fontWeight: '900', fontSize: 18, marginTop: 2 }}>{item.diseaseName}</Text>
                        </View>
                    </>
                )}
            </View>

            {/* Feedback Section */}
            <View style={{ marginBottom: 16 }}>
                {isValidated && !isEditing ? (
                    <View style={{ backgroundColor: isDark ? 'rgba(16, 185, 129, 0.05)' : '#F0FDF4', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#DCFCE7' }}>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: '#166534', marginBottom: 4 }}>{item.agronomistFeedback ? 'Your Feedback:' : 'Validated without feedback.'}</Text>
                        <Text style={{ color: '#15803D', fontSize: 14 }}>{item.agronomistFeedback || feedback}</Text>
                    </View>
                ) : (
                    <TextInput
                        style={[styles.input, {
                            height: 60,
                            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFF',
                            color: colors.text,
                            borderColor: isDark ? '#334155' : '#E2E8F0',
                            borderRadius: 8,
                            paddingHorizontal: 12,
                            borderWidth: 1
                        }]}
                        placeholder="Expert Feedback..."
                        placeholderTextColor={colors.textSecondary + '80'}
                        value={feedback}
                        onChangeText={setFeedback}
                        multiline
                    />
                )}
            </View>

            {/* Actions */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
                {!isEditing ? (
                    <>
                        {isValidated ? (
                            <View style={[styles.btn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', borderWidth: 1, flex: 1, height: 42 }]}>
                                <CheckCircle size={16} color="#10B981" />
                                <Text style={[styles.btnText, { color: '#10B981', fontWeight: '800' }]}>VALIDATED</Text>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={[styles.btn, { backgroundColor: '#10B981', flex: 1, height: 42, shadowColor: '#000', elevation: 2 }]}
                                onPress={() => onReviewAction(activeTab, item._id, 'approved', feedback, null)}
                                disabled={actionLoading === item._id}
                            >
                                {actionLoading === item._id ? <ActivityIndicator color="#FFF" size="small" /> : (
                                    <>
                                        <CheckCircle size={16} color="#FFF" />
                                        <Text style={styles.btnText}>VALIDATE</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={[styles.btn, { backgroundColor: '#FFF', borderColor: '#E2E8F0', borderWidth: 1, flex: 1, height: 42 }]}
                            onPress={() => setIsEditing(true)}
                        >
                            <Edit3 size={16} color="#64748B" />
                            <Text style={[styles.btnText, { color: '#64748B' }]}>EDIT</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity style={[styles.btn, { backgroundColor: '#10B981', flex: 1, height: 42 }]} onPress={async () => {
                            await onReviewAction(activeTab, item._id, 'corrected', feedback, null);
                            setIsEditing(false);
                        }} disabled={actionLoading === item._id}>
                            {actionLoading === item._id ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.btnText}>SAVE</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.btnCancel, { flex: 1, height: 42, justifyContent: 'center', alignItems: 'center' }]} onPress={() => setIsEditing(false)}>
                            <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>CANCEL</Text>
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
    const { colors, isDark, toggleTheme } = useTheme();
    const styles = React.useMemo(() => createStyles(colors, isDark), [colors, isDark]);

    // Navigation State
    const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard' | 'queries' | 'reports'
    const [activeTab, setActiveTab] = useState('crop');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Data State
    const [pendingData, setPendingData] = useState({ crop: [], yield: [], fertilizer: [], disease: [] });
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
    const [reviewTabStatus, setReviewTabStatus] = useState('pending'); // 'pending' | 'validated'

    const handleLogout = useCallback(() => {
        setIsMenuOpen(false);
        logout();
        navigation.replace('Login');
    }, [logout, navigation]);

    // Initial Load
    useFocusEffect(
        useCallback(() => {
            if (activeSection === 'dashboard') fetchDashboardData();
            if (activeSection === 'queries') fetchQueries();
            if (activeSection === 'verified') fetchVerifiedQueries();
            if (activeSection === 'reports') fetchExpertStats();
        }, [activeSection, fetchDashboardData, fetchQueries, fetchVerifiedQueries, fetchExpertStats])
    );

    const fetchExpertStats = useCallback(async () => {
        setLoading(true);
        try {
            const data = await expertService.getExpertStats();
            setExpertStats(data);
        } catch (error) {
            console.error("Fetch Expert Stats Error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchVerifiedQueries = useCallback(async () => {
        setLoading(true);
        try {
            // Public route, no token needed, but client interceptor will handle it if present
            const res = await client.get('/verified-queries');
            setVerifiedQueries(res.data.data);
        } catch (error) {
            console.error("Fetch Verified Error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await expertService.getPendingReviews();
            // Map 'soil' key to 'crop' if backend still uses 'soil'
            setPendingData({
                crop: res.soil || [],
                yield: res.yield || [],
                fertilizer: res.fertilizer || [],
                disease: res.disease || []
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchQueries = useCallback(async () => {
        setLoading(true);
        try {
            const pdRes = await client.get('/queries/pending');
            setQueries(pdRes.data.data);

            const ansRes = await client.get('/queries/answered');
            setAnsweredQueries(ansRes.data.data);
        } catch (error) {
            console.error("Fetch Queries Error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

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
                [type]: prev[type].map(item => item._id === id ? {
                    ...item,
                    validationStatus: status,
                    agronomistFeedback: feedbackParam,
                    reviewedAt: new Date().toISOString()
                } : item)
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
            const res = await client.put(`/queries/${id}/answer`,
                { answer: replyText }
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
                        const res = await client.delete(`/queries/${id}/answer`);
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
            const res = await client.post('/verified-queries', newVerifiedQuery);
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
                        await client.delete(`/verified-queries/${id}`);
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
                                <TouchableOpacity
                                    style={[styles.btn, { backgroundColor: colors.primary, flex: 1, height: 36, minHeight: 36, paddingVertical: 6 }]}
                                    onPress={() => { setReplyText(item.answer || ''); setReplyingToId(item._id); }}
                                >
                                    <Edit3 size={14} color="#FFF" />
                                    <Text style={[styles.btnText, { fontSize: 11, fontWeight: '700' }]}>Edit Reply</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.btnIcon, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2', borderRadius: 8, flex: 0, paddingHorizontal: 12, height: 36 }]} onPress={() => handleDeleteAnswer(item._id)}>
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

    function renderVerifiedQueryItem(item) {
        return (
            <View key={item._id} style={[styles.card, { backgroundColor: colors.surface, shadowColor: isDark ? '#000' : '#E2E8F0' }]}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.cardType, { color: colors.primary, backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : colors.primary + '15' }]}>{item.category || 'Global Research'}</Text>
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
    }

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
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View style={{ backgroundColor: '#059669', padding: 6, borderRadius: 8 }}>
                            <Leaf size={20} color="#FFF" />
                        </View>
                        <View>
                            <Text style={{ fontSize: 18, fontWeight: '900', color: colors.text, lineHeight: 22 }}>
                                Krish<Text style={{ color: '#059669' }}>Yantra</Text>
                            </Text>
                            <Text style={{ fontSize: 10, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 }}>
                                {activeSection === 'dashboard' ? 'Agronomist Dashboard' :
                                    activeSection === 'queries' ? 'Farmer Queries' :
                                        activeSection === 'verified' ? 'Trend Research' : 'My Reports'}
                            </Text>
                        </View>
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

                        <ScrollView style={styles.menuItems} showsVerticalScrollIndicator={false}>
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

                            <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? '#334155' : '#FBBF2420' }]}>
                                    {isDark ? <Sun size={20} color="#FBBF24" /> : <Moon size={20} color="#64748B" />}
                                </View>
                                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={[styles.menuItemText, { color: colors.text }]}>{isDark ? 'Light Mode' : 'Dark Mode'}</Text>
                                    <View style={{ width: 34, height: 18, borderRadius: 10, backgroundColor: isDark ? colors.primary : '#CBD5E1', padding: 2, justifyContent: 'center' }}>
                                        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#FFF', alignSelf: isDark ? 'flex-end' : 'flex-start' }} />
                                    </View>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); navigation.navigate('Settings'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <Settings size={20} color={colors.text} />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Settings</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? '#450a0a' : '#FEE2E2' }]}>
                                    <LogOut size={20} color="#EF4444" />
                                </View>
                                <Text style={[styles.menuItemText, { color: '#EF4444' }]}>Logout</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>



            {/* Main Content */}
            <View style={styles.content}>
                {loading ? (
                    <SkeletonLoader count={4} />
                ) : (
                    <View style={{ flex: 1 }}>
                        {activeSection === 'dashboard' && (
                            <View style={{ flex: 1 }}>
                                {/* Category Selection Row */}
                                <View style={{ paddingHorizontal: 16, paddingTop: 16, flexDirection: 'row', gap: 6 }}>
                                    {[
                                        { id: 'crop', label: 'Crop', icon: <Leaf size={14} />, dataKey: 'crop' },
                                        { id: 'yield', label: 'Yield', icon: <TrendingUp size={14} />, dataKey: 'yield' },
                                        { id: 'fertilizer', label: 'Fertiliser', icon: <FlaskConical size={14} />, dataKey: 'fertilizer' },
                                        { id: 'disease', label: 'Disease', icon: <Bug size={14} />, dataKey: 'disease' }
                                    ].map(tab => {
                                        const pendingCount = (pendingData[tab.dataKey] || []).filter(item => {
                                            const status = String(item.validationStatus || item.reviewStatus || 'pending').toLowerCase();
                                            return status === 'pending';
                                        }).length;

                                        return (
                                            <TouchableOpacity
                                                key={tab.id}
                                                onPress={() => setActiveTab(tab.id)}
                                                style={[
                                                    { flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5 },
                                                    activeTab === tab.id ? { backgroundColor: colors.primary, borderColor: colors.primary } : { backgroundColor: colors.surface, borderColor: colors.border }
                                                ]}
                                            >
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                                    {React.cloneElement(tab.icon, { color: activeTab === tab.id ? '#FFF' : colors.primary })}
                                                    <Text style={{ fontSize: 10, fontWeight: '800', color: activeTab === tab.id ? '#FFF' : colors.text }}>{tab.label}</Text>
                                                </View>
                                                {pendingCount > 0 && (
                                                    <View style={{ position: 'absolute', top: -6, right: -6, backgroundColor: '#EF4444', borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 1.5, borderColor: colors.background }}>
                                                        <Text style={{ fontSize: 8, fontWeight: '900', color: '#FFF' }}>{pendingCount}</Text>
                                                    </View>
                                                )}
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>

                                {/* Dynamic Status Toggle for Dashboard */}
                                <View style={{ flexDirection: 'row', padding: 16, gap: 10 }}>
                                    <TouchableOpacity
                                        style={[{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1 }, reviewTabStatus === 'pending' ? { backgroundColor: '#10B981', borderColor: '#10B981' } : { backgroundColor: colors.surface, borderColor: colors.border }]}
                                        onPress={() => setReviewTabStatus('pending')}
                                    >
                                        {(() => {
                                            const pCount = (pendingData[activeTab] || []).filter(item => {
                                                const s = String(item.validationStatus || item.reviewStatus || 'pending').toLowerCase();
                                                return s === 'pending';
                                            }).length;
                                            return (
                                                <>
                                                    <Clock size={16} color={reviewTabStatus === 'pending' ? '#FFF' : colors.textSecondary} style={{ marginRight: 8 }} />
                                                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: reviewTabStatus === 'pending' ? '#FFF' : colors.textSecondary }}>Pending</Text>
                                                    {pCount > 0 && (
                                                        <View style={{ marginLeft: 6, backgroundColor: reviewTabStatus === 'pending' ? '#FFF' : '#EF4444', borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                                                            <Text style={{ fontSize: 8, fontWeight: '900', color: reviewTabStatus === 'pending' ? '#10B981' : '#FFF' }}>{pCount}</Text>
                                                        </View>
                                                    )}
                                                </>
                                            );
                                        })()}
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1 }, reviewTabStatus === 'validated' ? { backgroundColor: '#10B981', borderColor: '#10B981' } : { backgroundColor: colors.surface, borderColor: colors.border }]}
                                        onPress={() => setReviewTabStatus('validated')}
                                    >
                                        {(() => {
                                            const vCount = (pendingData[activeTab] || []).filter(item => {
                                                const s = String(item.validationStatus || item.reviewStatus || 'pending').toLowerCase();
                                                return s === 'approved' || s === 'corrected' || s === 'validated';
                                            }).length;
                                            return (
                                                <>
                                                    <CheckCircle size={16} color={reviewTabStatus === 'validated' ? '#FFF' : colors.textSecondary} style={{ marginRight: 8 }} />
                                                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: reviewTabStatus === 'validated' ? '#FFF' : colors.textSecondary }}>Validated ({vCount})</Text>
                                                </>
                                            );
                                        })()}
                                    </TouchableOpacity>
                                </View>
                                <ScrollView
                                    contentContainerStyle={{ paddingBottom: 100 }}
                                    refreshControl={
                                        <RefreshControl
                                            refreshing={loading}
                                            onRefresh={() => {
                                                fetchDashboardData();
                                                fetchExpertStats();
                                            }}
                                            colors={[colors.primary]}
                                            tintColor={colors.primary}
                                        />
                                    }
                                >
                                    {(() => {
                                        const filteredItems = pendingData[activeTab]?.filter(item => {
                                            const status = String(item.validationStatus || item.reviewStatus || 'pending').toLowerCase();
                                            if (reviewTabStatus === 'pending') return status === 'pending';
                                            return status === 'approved' || status === 'corrected' || status === 'validated';
                                        }) || [];

                                        if (filteredItems.length > 0) {
                                            return filteredItems.map(item => (
                                                <DashboardReviewCard
                                                    key={item._id}
                                                    item={item}
                                                    activeTab={activeTab}
                                                    onReviewAction={handleReviewAction}
                                                    actionLoading={actionLoading}

                                                    colors={colors}
                                                    isDark={isDark}
                                                    styles={styles}
                                                />
                                            ));
                                        }

                                        return (
                                            <View style={styles.emptyState}>
                                                <CheckCircle size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                                    No {reviewTabStatus} {activeTab} reviews found.
                                                </Text>
                                                <Text style={{ fontSize: 10, color: colors.textSecondary, marginTop: 4 }}>
                                                    (Total items in category: {pendingData[activeTab]?.length || 0})
                                                </Text>
                                            </View>
                                        );
                                    })()}
                                </ScrollView>
                            </View>
                        )}

                        {activeSection === 'queries' && (
                            <View style={{ flex: 1 }}>
                                <View style={[styles.tabRow, { paddingHorizontal: 16, marginTop: 10 }]}>
                                    <TouchableOpacity style={[styles.tab, { flex: 1, backgroundColor: colors.surface, borderColor: colors.border }, queryTab === 'pending' && [styles.activeTab, { backgroundColor: colors.primary, borderColor: colors.primary }]]} onPress={() => setQueryTab('pending')}>
                                        <Text style={[styles.tabText, { color: colors.textSecondary }, queryTab === 'pending' && styles.activeTabText]}>Pending</Text>
                                        {queries.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{queries.length}</Text></View>}
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.tab, { flex: 1, backgroundColor: colors.surface, borderColor: colors.border, marginRight: 0 }, queryTab === 'answered' && [styles.activeTab, { backgroundColor: colors.primary, borderColor: colors.primary }]]} onPress={() => setQueryTab('answered')}>
                                        <Text style={[styles.tabText, { color: colors.textSecondary }, queryTab === 'answered' && styles.activeTabText]}>Answered</Text>
                                    </TouchableOpacity>
                                </View>

                                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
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
                                </ScrollView>
                            </View>
                        )}

                        {activeSection === 'verified' && (
                            <View style={{ flex: 1 }}>
                                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                                    <View style={{ marginTop: 10 }}>
                                        <View style={{ backgroundColor: isDark ? '#064E3B' : '#ECFDF5', padding: 16, borderRadius: 16, marginBottom: 16, marginHorizontal: 16 }}>
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <View>
                                                    <Text style={{ color: isDark ? '#FFF' : '#065F46', fontWeight: 'bold', fontSize: 16 }}>Verified Chatbot Research</Text>
                                                    <Text style={{ color: isDark ? '#A7F3D0' : '#047857', fontSize: 11 }}>Contribute to global AI knowledge base.</Text>
                                                </View>
                                                <TouchableOpacity
                                                    onPress={() => setIsAddVerifiedOpen(true)}
                                                    style={{ backgroundColor: colors.primary, padding: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}
                                                >
                                                    <Plus size={20} color="#FFF" />
                                                    <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>ADD NEW</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>

                                    {verifiedQueries.length > 0 ? verifiedQueries.map(item => renderVerifiedQueryItem(item)) :
                                        <View style={styles.emptyState}>
                                            <TrendingUp size={40} color={isDark ? colors.border : "#CBD5E1"} />
                                            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No verified queries</Text>
                                        </View>
                                    }
                                </ScrollView>

                                {/* Add New Verified Query Modal */}
                                <Modal
                                    visible={isAddVerifiedOpen}
                                    transparent={true}
                                    animationType="slide"
                                    onRequestClose={() => setIsAddVerifiedOpen(false)}
                                >
                                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                                        <View style={[styles.card, {
                                            backgroundColor: colors.surface,
                                            borderTopLeftRadius: 30,
                                            borderTopRightRadius: 30,
                                            borderBottomLeftRadius: 0,
                                            borderBottomRightRadius: 0,
                                            padding: 24,
                                            width: '100%',
                                            marginHorizontal: 0,
                                            marginBottom: 0,
                                            elevation: 20,
                                            shadowColor: '#000',
                                            shadowOpacity: 0.3,
                                            shadowRadius: 10
                                        }]}>
                                            {/* Drag Handle */}
                                            <View style={{ width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 }} />

                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Add Research Data</Text>
                                                <TouchableOpacity onPress={() => setIsAddVerifiedOpen(false)} style={{ padding: 4 }}>
                                                    <X size={24} color={colors.textSecondary} />
                                                </TouchableOpacity>
                                            </View>

                                            <View style={{ gap: 16 }}>
                                                <View>
                                                    <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase' }}>Research Question</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, height: 50 }]}
                                                        placeholder="Type global question..."
                                                        placeholderTextColor={colors.textSecondary + '80'}
                                                        value={newVerifiedQuery.question}
                                                        onChangeText={t => setNewVerifiedQuery({ ...newVerifiedQuery, question: t })}
                                                    />
                                                </View>

                                                <View>
                                                    <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase' }}>Expert Answer</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, height: 100, textAlignVertical: 'top' }]}
                                                        placeholder="Provide technical answer..."
                                                        placeholderTextColor={colors.textSecondary + '80'}
                                                        value={newVerifiedQuery.answer}
                                                        onChangeText={t => setNewVerifiedQuery({ ...newVerifiedQuery, answer: t })}
                                                        multiline
                                                    />
                                                </View>

                                                <View>
                                                    <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase' }}>Trending Score (0-100)</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border, height: 50 }]}
                                                        placeholder="50"
                                                        keyboardType="numeric"
                                                        value={(newVerifiedQuery.trendScore || 0).toString()}
                                                        onChangeText={t => setNewVerifiedQuery({ ...newVerifiedQuery, trendScore: parseInt(t, 10) || 0 })}
                                                    />
                                                </View>
                                            </View>

                                            <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
                                                <TouchableOpacity
                                                    style={[styles.btn, styles.btnApprove, { height: 50 }]}
                                                    onPress={handleSaveVerifiedQuery}
                                                    disabled={actionLoading === 'save_verified'}
                                                >
                                                    {actionLoading === 'save_verified' ? <ActivityIndicator color="#FFF" /> : (
                                                        <>
                                                            <CheckCircle size={18} color="#FFF" />
                                                            <Text style={styles.btnText}>Submit Data</Text>
                                                        </>
                                                    )}
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={[styles.btnCancel, { height: 50, flex: 0.4 }]}
                                                    onPress={() => setIsAddVerifiedOpen(false)}
                                                >
                                                    <Text style={styles.btnCancelText}>Cancel</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </Modal>
                            </View>
                        )}

                        {activeSection === 'reports' && (
                            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                                <View style={{ padding: 16 }}>
                                    <View style={styles.tabHeader}>
                                        <Text style={styles.subHeaderTitle}>Performance Pulse</Text>
                                        <View style={styles.aiBadge}>
                                            <TrendingUp size={12} color="#FFF" />
                                            <Text style={styles.aiBadgeText}>LIVE Insights</Text>
                                        </View>
                                    </View>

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
                                            <TouchableOpacity
                                                key={index}
                                                onPress={() => {
                                                    setActiveSection('dashboard');
                                                    if (activity.type === 'Crop Analysis' || activity.type === 'Crop' || activity.type === 'Soil') setActiveTab('crop');
                                                    else if (activity.type === 'Yield Forecast' || activity.type === 'Yield') setActiveTab('yield');
                                                    else if (activity.type === 'Fertilizer') setActiveTab('fertilizer');
                                                    else setActiveTab('disease');
                                                }}
                                                style={[styles.reportItem, { backgroundColor: colors.surface }]}
                                            >
                                                <View style={[styles.reportIcon, {
                                                    backgroundColor: (activity.type === 'Crop Analysis' || activity.type === 'Crop' || activity.type === 'Soil') ? (isDark ? '#064E3B' : '#D1FAE5') :
                                                        activity.type === 'Yield Forecast' ? (isDark ? '#1E3A8A' : '#DBEAFE') :
                                                            activity.type === 'Fertilizer' ? (isDark ? '#78350F' : '#FEF3C7') :
                                                                (isDark ? '#4C1D95' : '#EDE9FE')
                                                }]}>
                                                    {activity.type === 'Crop Analysis' || activity.type === 'Crop' || activity.type === 'Soil' ? <FlaskConical size={24} color={activity.type === 'Crop Analysis' || activity.type === 'Crop' || activity.type === 'Soil' ? '#10B981' : '#6366F1'} /> :
                                                        activity.type === 'Yield Forecast' ? <TrendingUp size={24} color="#3B82F6" /> :
                                                            activity.type === 'Fertilizer' ? <Leaf size={24} color="#F59E0B" /> :
                                                                <Bug size={24} color="#8B5CF6" />}
                                                </View>
                                                <View style={styles.reportContent}>
                                                    <Text style={[styles.reportTitle, { color: colors.text }]}>{activity.title === 'Forecast Verified' ? 'Yield Verified' : activity.title}</Text>
                                                    <Text style={[styles.reportDesc, { color: colors.textSecondary }]} numberOfLines={1}>{activity.desc || "Verified technical parameters and provided corrective guidance."}</Text>
                                                    {activity.details && (
                                                        <Text style={{ fontSize: 10, color: '#94A3B8', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', marginBottom: 4 }} numberOfLines={1}>
                                                            {activity.details}
                                                        </Text>
                                                    )}
                                                    <Text style={styles.reportDate}>{new Date(activity.date).toLocaleDateString()} at {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Verified</Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))
                                    ) : (
                                        <View style={styles.warningBox}>
                                            <Text style={styles.warningText}>No recent validation activity recorded. Start validating pending queries to generate insights.</Text>
                                        </View>
                                    )}
                                </View>
                            </ScrollView>
                        )}
                    </View>
                )}
            </View>

            {/* Unified Scrollable Bottom Navigation */}
            <View style={[styles.bottomNav, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Platform.OS === 'ios' ? 15 : 8, paddingTop: 8 }]}>
                <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-around' }}>
                    {[
                        { id: 'dashboard', section: 'dashboard', label: 'Home', icon: <Activity size={22} /> },
                        { id: 'queries', section: 'queries', label: 'Queries', icon: <MessageCircle size={22} /> },
                        { id: 'verified', section: 'verified', label: 'Trends', icon: <TrendingUp size={22} /> },
                        { id: 'reports', section: 'reports', label: 'Reports', icon: <FileText size={22} /> },
                        { id: 'profile', section: 'profile', label: 'Profile', icon: <User size={22} /> }
                    ].map(item => {
                        const isActive = activeSection === item.section;

                        return (
                            <TouchableOpacity
                                key={item.id}
                                onPress={() => {
                                    if (item.id === 'profile') {
                                        navigation.navigate('Profile');
                                        return;
                                    }
                                    setActiveSection(item.section);
                                }}
                                style={[
                                    { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, minWidth: 64 },
                                ]}
                            >
                                <View style={{ marginBottom: 2 }}>
                                    {React.cloneElement(item.icon, {
                                        color: isActive ? colors.primary : colors.textSecondary,
                                        size: 22
                                    })}
                                </View>
                                <Text style={[
                                    { fontSize: 10, fontWeight: '700' },
                                    { color: isActive ? colors.primary : colors.textSecondary }
                                ]}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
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
    btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, gap: 8, minHeight: 48 },
    btnIcon: { padding: 10, justifyContent: 'center', alignItems: 'center' },
    btnApprove: { backgroundColor: '#10B981' },
    btnEdit: { backgroundColor: '#F59E0B' },
    btnSubmit: { backgroundColor: '#059669' },
    btnReply: { backgroundColor: '#10B981', marginTop: 10 },
    btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13, textTransform: 'uppercase', textAlign: 'center' },

    btnCancel: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: colors.border },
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
