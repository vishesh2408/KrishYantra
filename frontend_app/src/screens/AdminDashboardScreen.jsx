import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, FlatList, TextInput, Image, Modal, TouchableWithoutFeedback, Platform, RefreshControl, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut, Users, Activity, Shield, AlertTriangle, Trash2, Edit2, Play, Database, Save, X, MessageSquare, Settings, CheckCircle, Plus, FileText, Check, Menu, Leaf, User, Bug, Bell, ChevronRight, BarChart3, Clock, TrendingUp, HelpCircle, UploadCloud, UserPlus, Sun, Moon } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import client from '../services/apiClient';
import SkeletonLoader from '../components/SkeletonLoader';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import tw from 'twrnc';

const AdminDashboardScreen = ({ navigation, route }) => {
    const { user, token, logout } = useContext(AuthContext);
    const { colors, isDark, toggleTheme } = useTheme();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('stats'); // 'stats' | 'users' | 'system' | 'verified' | 'requests' | 'reports'
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Data State
    const [stats, setStats] = useState({ users: 0, activeModels: 4, systemHealth: 'Healthy', chatLimit: 2 });
    const [users, setUsers] = useState([]);

    // Verified Query State
    const [verifiedQueries, setVerifiedQueries] = useState([]);
    const [newQuery, setNewQuery] = useState({ question: '', answer: '', category: 'general', trendScore: 50 });
    const [isAddQueryVisible, setIsAddQueryVisible] = useState(false);
    const [editingQueryId, setEditingQueryId] = useState(null);

    // Applications State
    const [applications, setApplications] = useState([]);

    // Settings State
    const [chatLimitInput, setChatLimitInput] = useState('2');
    
    // Disease Cure State
    const [diseaseCures, setDiseaseCures] = useState([]);
    const [newCure, setNewCure] = useState({ diseaseName: '', displayName: '', treatment: '', cropType: 'Rice' });
    const [isAddCureVisible, setIsAddCureVisible] = useState(false);
    const [editingCureId, setEditingCureId] = useState(null);

    // User Edit State
    const [editingUserId, setEditingUserId] = useState(null);
    const [editRole, setEditRole] = useState('user');
    const [deletionRequests, setDeletionRequests] = useState([]);

    // Alerts State
    const [alerts, setAlerts] = useState([]);
    const [isAddAlertVisible, setIsAddAlertVisible] = useState(false);
    const [editingAlertId, setEditingAlertId] = useState(null);
    const [newAlert, setNewAlert] = useState({ type: 'general', title: '', message: '', icon: 'Bell', priority: 0, language: 'en' });
    const [activities, setActivities] = useState([]);

    // FAQ State
    const [faqItems, setFaqItems] = useState([]);
    const [selectedFaqLang, setSelectedFaqLang] = useState('en');
    const [editingFaqLegal, setEditingFaqLegal] = useState(null);
    const [newFaqItem, setNewFaqItem] = useState({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
    const [isAddFaqVisible, setIsAddFaqVisible] = useState(false);
    const [editingFaqIdx, setEditingFaqIdx] = useState(null);
    const [isAddSectionVisible, setIsAddSectionVisible] = useState(false);

    const styles = React.useMemo(() => createStyles(colors, isDark), [colors, isDark]);

    useEffect(() => {
        if (route.params?.initialTab) {
            setActiveTab(route.params.initialTab);
        }
    }, [route.params]);

    useEffect(() => {
        if (activeTab === 'stats') fetchStats();
        if (activeTab === 'users') fetchUsers();
        if (activeTab === 'system') fetchStats();
        if (activeTab === 'verified') fetchVerifiedQueries();
        if (activeTab === 'requests') fetchApplications();
        if (activeTab === 'cures') fetchDiseaseCures();
        if (activeTab === 'legal') fetchLegalContents();
        if (activeTab === 'deletion-requests') fetchDeletionRequests();
        if (activeTab === 'alerts') fetchAlerts();
        if (activeTab === 'reports') fetchActivities();
        if (activeTab === 'faq') fetchFaq(selectedFaqLang);
    }, [activeTab, selectedFaqLang, fetchStats, fetchUsers, fetchVerifiedQueries, fetchApplications, fetchDiseaseCures, fetchLegalContents, fetchDeletionRequests, fetchAlerts, fetchActivities, fetchFaq]);

    const getAuthHeader = async () => {
        const storedToken = await AsyncStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${storedToken}` } };
    };

    const fetchStats = useCallback(async () => {
        setLoading(true);
        try {
            if (!token) {
                logout();
                navigation.replace('Login');
                return;
            }
            const res = await client.get('/admin/stats');
            setStats(res.data.data);
            if (res.data.data.chatLimit) setChatLimitInput(res.data.data.chatLimit.toString());
        } catch (err) {
            if (err.response?.status !== 404) {
                console.error('Fetch FAQ Error:', err);
            }
            if (err.response && err.response.status === 401) {
                logout();
                navigation.replace('Login');
            }
        } finally { setLoading(false); }
    }, [token, logout, navigation]);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            if (!token) return;
            const res = await client.get('/admin/users');
            setUsers(res.data.data);
        } catch (err) {
            if (err.response && err.response.status === 401) {
                logout();
                navigation.replace('Login');
            } else {
                showToast('Failed to load users', 'error');
            }
        } finally { setLoading(false); }
    }, [token, logout, navigation, showToast]);

    const fetchVerifiedQueries = useCallback(async () => {
        setLoading(true);
        try {
            if (!token) return;
            const res = await client.get('/verified-queries'); 
            setVerifiedQueries(res.data.data);
        } catch (err) {
            if (err.response?.status !== 404) {
                console.error('Fetch FAQ Error:', err);
            }
            if (err.response && err.response.status === 401) {
                logout();
                navigation.replace('Login');
            } else {
                showToast('Failed to load verified queries', 'error');
            }
        } finally {
            setLoading(false);
        }
    }, [token, logout, navigation, showToast]);

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        try {
            if (!token) return;
            const res = await client.get('/agronomist');
            setApplications(res.data.data);
        } catch (err) {
            if (err.response?.status !== 404) {
                console.error('Fetch FAQ Error:', err);
            }
            if (err.response && err.response.status === 401) {
                logout();
                navigation.replace('Login');
            } else {
                showToast('Failed to load applications', 'error');
            }
        } finally { setLoading(false); }
    }, [token, logout, navigation, showToast]);

    const fetchActivities = useCallback(async () => {
        setLoading(true);
        try {
            if (!token) return;
            const res = await client.get('/admin/activities');
            setActivities(res.data.data);
        } catch (err) {
            if (err.response?.status !== 404) {
                console.error('Fetch FAQ Error:', err);
            }
            if (err.response && err.response.status === 401) {
                logout();
                navigation.replace('Login');
            } else {
                showToast('Failed to load system activities', 'error');
            }
        } finally { setLoading(false); }
    }, [token, logout, navigation, showToast]);

    const fetchFaq = useCallback(async (lang) => {
        setLoading(true);
        try {
            if (!token) return;
            const res = await client.get(`/legal/faq?lang=${lang}`);
            setEditingFaqLegal(res.data.data);
            setFaqItems(res.data.data.content?.faqs || []);
        } catch (err) {
            if (err.response?.status !== 404) {
                console.error('Fetch FAQ Error:', err);
            }
            setEditingFaqLegal(null);
            setFaqItems([]);
            showToast(`FAQ for ${lang} not found.`, 'info');
        } finally { setLoading(false); }
    }, [token, showToast]);

    const handleSyncFaq = async () => {
        if (faqItems.length === 0) {
            showToast('Add at least one entry before syncing', 'warning');
            return;
        }
        setLoading(true);
        try {
            await client.post('/legal', {
                type: 'faq',
                title: editingFaqLegal ? editingFaqLegal.title : `KrishYantra FAQ (${selectedFaqLang.toUpperCase()})`,
                language: selectedFaqLang,
                content: { faqs: faqItems },
                version: editingFaqLegal ? (parseFloat(editingFaqLegal.version) + 0.1).toFixed(1) : "1.0"
            });
            showToast('FAQ Cloud Instance Updated!', 'success');
            fetchFaq(selectedFaqLang);
        } catch (err) {
            showToast('Sync failed', 'error');
        } finally { setLoading(false); }
    };


    const fetchDiseaseCures = useCallback(async () => {
        setLoading(true);
        try {
            const res = await client.get('/admin/disease-cures');
            setDiseaseCures(res.data.data);
        } catch (err) {
            showToast('Failed to load disease cures', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    const fetchDeletionRequests = useCallback(async () => {
        setLoading(true);
        try {
            const res = await client.get('/admin/deletion-requests');
            setDeletionRequests(res.data.data);
        } catch (err) {
            showToast('Failed to load deletion requests', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    const fetchAlerts = useCallback(async () => {
        setLoading(true);
        try {
            const res = await client.get('/alerts/admin');
            setAlerts(res.data.data);
        } catch (err) {
            showToast('Failed to load alerts', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    const handleSaveAlert = async () => {
        if (!newAlert.title || !newAlert.message) {
            showToast('Title and Message are required', 'error');
            return;
        }
        try {
            if (editingAlertId) {
                await client.put(`/alerts/${editingAlertId}`, newAlert);
                showToast('Alert Updated', 'success');
            } else {
                await client.post('/alerts', newAlert);
                showToast('Alert Created', 'success');
            }
            setNewAlert({ type: 'general', title: '', message: '', icon: 'Bell', priority: 0, language: 'en' });
            setIsAddAlertVisible(false);
            setEditingAlertId(null);
            fetchAlerts();
        } catch (err) {
            showToast('Failed to save alert', 'error');
        }
    };

    const handleDeleteAlert = async (id) => {
        Alert.alert("Confirm Delete", "Delete this system alert?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await client.delete(`/alerts/${id}`);
                        setAlerts(prev => prev.filter(a => a._id !== id));
                        showToast('Alert Deleted', 'success');
                    } catch (err) { showToast('Failed to delete alert', 'error'); }
                }
            }
        ]);
    };

    const handleUpdateDeletionStatus = async (id, status) => {
        try {
            await client.put(`/admin/deletion-requests/${id}`, { status });
            showToast('Request status updated', 'success');
            fetchDeletionRequests();
        } catch (err) {
            showToast('Failed to update status', 'error');
        }
    };

    const handleSaveCure = async () => {
        if (!newCure.diseaseName || !newCure.displayName || !newCure.treatment) {
            showToast('All fields are required', 'error');
            return;
        }
        try {
            const res = await client.post('/admin/disease-cures', newCure);
            const saved = res.data.data;
            
            setDiseaseCures(prev => {
                const idx = prev.findIndex(c => c._id === saved._id || c.diseaseName === saved.diseaseName);
                if (idx !== -1) {
                    const next = [...prev];
                    next[idx] = saved;
                    return next;
                }
                return [saved, ...prev];
            });
            
            setNewCure({ diseaseName: '', displayName: '', treatment: '', cropType: 'Rice' });
            setIsAddCureVisible(false);
            setEditingCureId(null);
            showToast('Disease Knowledge Updated', 'success');
        } catch (err) {
            showToast('Failed to save cure info', 'error');
        }
    };

    const handleDeleteCure = async (id) => {
        Alert.alert("Confirm Delete", "Delete this disease cure record?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await client.delete(`/admin/disease-cures/${id}`);
                        setDiseaseCures(prev => prev.filter(c => c._id !== id));
                    } catch (err) { showToast('Failed to delete cure', 'error'); }
                }
            }
        ]);
    };

    // Legal Content logic
    const [legalContents, setLegalContents] = useState([]);
    const [editingLegal, setEditingLegal] = useState(null);
    const [legalJsonInput, setLegalJsonInput] = useState('');
    const [isJsonMode, setIsJsonMode] = useState(false);
    const [legalSections, setLegalSections] = useState([]);
    const [legalIntroduction, setLegalIntroduction] = useState('');
    const [newSection, setNewSection] = useState({ title: '', body: '', subsections: [], list: [] });
    const [editingSectionIdx, setEditingSectionIdx] = useState(null);

    const fetchLegalContents = useCallback(async () => {
        setLoading(true);
        try {
            const res = await client.get('/legal');
            setLegalContents(res.data.data);
        } catch (err) {
            showToast('Failed to load legal contents', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    const handleSaveLegalContent = async () => {
        try {
            let content;
            if (isJsonMode) {
                content = JSON.parse(legalJsonInput);
            } else {
                if (editingLegal.type === 'faq') {
                    content = { faqs: faqItems };
                } else {
                    content = { 
                        ...editingLegal.content,
                        sections: legalSections,
                        introduction: legalIntroduction
                    };
                }
            }

            await client.post('/legal', {
                type: editingLegal.type,
                title: editingLegal.title,
                content,
                version: (parseFloat(editingLegal.version || "1.0") + 0.1).toFixed(1)
            });
            showToast('Legal policy updated successfully', 'success');
            setEditingLegal(null);
            fetchLegalContents();
        } catch (err) {
            showToast(isJsonMode ? 'Invalid JSON format' : 'Update failed', 'error');
        }
    };

    const handleCreateQuery = async () => {
        if (!newQuery.question) {
            showToast('Question is required', 'error');
            return;
        }
        try {
            const { question, answer, category, trendScore } = newQuery;
            const cleanData = { question, answer, category, trendScore };
            if (editingQueryId) {
                const res = await client.put(`/verified-queries/${editingQueryId}`, cleanData);
                setVerifiedQueries(prev => prev.map(q => q._id === editingQueryId ? res.data.data : q));
                showToast('Verified Query Updated', 'success');
            } else {
                const res = await client.post('/verified-queries', cleanData);
                setVerifiedQueries([res.data.data, ...verifiedQueries]);
                showToast('Verified Query Added', 'success');
            }
            setNewQuery({ question: '', answer: '', category: 'general', trendScore: 50 });
            setIsAddQueryVisible(false);
            setEditingQueryId(null);
        } catch (err) {
            showToast('Failed to save query', 'error');
        }
    };

    const handleDeleteQuery = async (id) => {
        Alert.alert("Confirm Delete", "Delete this verified query?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await client.delete(`/verified-queries/${id}`);
                        setVerifiedQueries(prev => prev.filter(q => q._id !== id));
                    } catch (err) { showToast('Failed to delete query', 'error'); }
                }
            }
        ]);
    };

    const handleAppAction = async (id, status) => {
        try {
            await client.put(`/agronomist/${id}`, { status });
            setApplications(prev => prev.filter(app => app._id !== id));
            showToast(`Application ${status}`, 'success');
        } catch (err) {
            showToast('Action failed', 'error');
        }
    };

    const handleUpdateSettings = async () => {
        const limit = parseInt(chatLimitInput, 10);
        if (isNaN(limit) || limit < 0) {
            showToast('Please enter a valid number', 'error');
            return;
        }

        try {
            await client.put('/admin/settings', { chatLimitPer24h: limit });
            showToast('Configuration updated successfully', 'success');
            fetchStats(); // Refresh
        } catch (err) {
            showToast('Failed to update settings', 'error');
        }
    };

    const handleUpdateRole = async (id) => {
        try {
            await client.put(`/admin/users/${id}`, { role: editRole });
            setUsers(prev => prev.map(u => u._id === id ? { ...u, role: editRole } : u));
            setEditingUserId(null);
            showToast('User role updated', 'success');
        } catch (err) {
            showToast('Failed to update role', 'error');
        }
    };

    const handleDeleteUser = async (id) => {
        Alert.alert("Confirm Delete", "Delete this user?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await client.delete(`/admin/users/${id}`);
                        setUsers(prev => prev.filter(u => u._id !== id));
                    } catch (err) { showToast('Failed to delete user', 'error'); }
                }
            }
        ]);
    };

    const handleRetrain = () => {
        showToast("AI Model retraining process initiated.", 'info');
    };

    // --- RENDERERS ---

    const renderStatCard = (label, value, icon, color, bg) => {
        const targetTab =
            label === "Total Users" ? 'users' :
                label === "Verified Q&A" ? 'verified' :
                    label === "Requests" ? 'requests' :
                        label === "Alerts" ? 'alerts' :
                            label === "System" ? 'system' : 'stats';

        return (
            <TouchableOpacity
                style={[styles.statCard, { backgroundColor: isDark ? colors.surface : bg, borderColor: colors.border, borderWeight: 1 }]}
                onPress={() => setActiveTab(targetTab)}
            >
                <View style={[styles.statIconContainer, { backgroundColor: isDark ? colors.inputBg : '#F1F5F9' }]}>
                    {icon}
                </View>
                <Text style={[styles.statValue, { color: isDark ? colors.primary : color }]}>{value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
            </TouchableOpacity>
        );
    };

    const renderLegalItem = ({ item }) => (
        <View style={[styles.queryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.queryHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.queryQuestion, { color: colors.text }]}>{item.title}</Text>
                    <Text style={[styles.queryAnswer, { color: colors.textSecondary }]}>Type: {item.type} • v{item.version}</Text>
                </View>
                <TouchableOpacity 
                    onPress={async () => {
                        try {
                            setLoading(true);
                            const res = await client.get(`/legal/${item.type}`);
                            const data = res.data.data;
                            setEditingLegal(data);
                            setLegalJsonInput(JSON.stringify(data.content, null, 2));
                            
                            // Initialize structured states
                            if (data.type === 'faq') {
                                setFaqItems(data.content?.faqs || []);
                            } else {
                                setLegalSections(data.content?.sections || []);
                                setLegalIntroduction(data.content?.introduction || '');
                            }
                            setIsJsonMode(false);
                        } catch (err) {
                            showToast('Failed to load content', 'error');
                        } finally {
                            setLoading(false);
                        }
                    }} 
                    style={[styles.deleteBtn, { backgroundColor: colors.primary + '10' }]}
                >
                    <Edit2 size={16} color={colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderVerifiedQueryItem = ({ item }) => (
        <View style={[styles.queryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.queryHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.queryQuestion, { color: colors.text }]}>{item.question}</Text>
                    <Text style={[styles.queryAnswer, { color: colors.textSecondary }]} numberOfLines={2}>{item.answer}</Text>
                </View>
                <View style={{ gap: 8 }}>
                    <TouchableOpacity 
                        onPress={() => {
                            setNewQuery({ question: item.question, answer: item.answer, category: item.category, trendScore: item.trendScore || 50 });
                            setEditingQueryId(item._id);
                            setIsAddQueryVisible(true);
                        }} 
                        style={[styles.deleteBtn, { backgroundColor: isDark ? colors.inputBg : '#F1F5F9' }]}
                    >
                        <Edit2 size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteQuery(item._id)} style={[styles.deleteBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                        <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.queryFooter}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                    <View style={[styles.categoryBadge, { backgroundColor: colors.inputBg }]}>
                        <Text style={[styles.categoryText, { color: colors.primary }]}>{item.category}</Text>
                    </View>
                    <View style={[styles.categoryBadge, { backgroundColor: '#F0FDF4' }]}>
                        <Text style={[styles.categoryText, { color: '#059669' }]}>★ {item.trendScore || 0}</Text>
                    </View>
                </View>
                <Text style={[styles.queryDate, { color: colors.textSecondary }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
        </View>
    );

    const renderDiseaseCureItem = ({ item }) => (
        <View style={[styles.queryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.queryHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.queryQuestion, { color: colors.text }]}>{item.displayName}</Text>
                    <Text style={[styles.queryAnswer, { color: colors.textSecondary, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 10 }]}>{item.diseaseName}</Text>
                    <Text style={[styles.queryAnswer, { color: colors.text, marginTop: 4 }]} numberOfLines={3}>{item.treatment}</Text>
                </View>
                <View style={{ gap: 8 }}>
                    <TouchableOpacity 
                        onPress={() => {
                            setNewCure(item);
                            setEditingCureId(item._id);
                            setIsAddCureVisible(true);
                        }} 
                        style={[styles.deleteBtn, { backgroundColor: isDark ? colors.inputBg : '#F1F5F9' }]}
                    >
                        <Edit2 size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteCure(item._id)} style={[styles.deleteBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                        <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.queryFooter}>
                <View style={[styles.categoryBadge, { backgroundColor: '#ECFDF5' }]}>
                    <Text style={[styles.categoryText, { color: '#059669' }]}>{item.cropType}</Text>
                </View>
                <Text style={[styles.queryDate, { color: colors.textSecondary }]}>Managed by DB</Text>
            </View>
        </View>
    );

    const renderFaqItem = ({ item, index }) => (
        <View style={[styles.queryCard, { backgroundColor: colors.surface, borderLeftColor: item.color || '#10B981' }]}>
            <View style={styles.queryHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.queryQuestion, { color: colors.text }]}>{item.question}</Text>
                    <Text style={[styles.queryAnswer, { color: colors.textSecondary }]} numberOfLines={3}>{item.answer}</Text>
                </View>
                <View style={{ gap: 8 }}>
                    <TouchableOpacity 
                        onPress={() => {
                            setNewFaqItem(item);
                            setEditingFaqIdx(index);
                            setIsAddFaqVisible(true);
                        }} 
                        style={[styles.deleteBtn, { backgroundColor: colors.inputBg }]}
                    >
                        <Edit2 size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => {
                            Alert.alert('Delete Item', 'Remove this FAQ item from the local list?', [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Delete', style: 'destructive', onPress: () => setFaqItems(faqItems.filter((_, i) => i !== index)) }
                            ]);
                        }} 
                        style={[styles.deleteBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}
                    >
                        <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.queryFooter}>
                <View style={[styles.categoryBadge, { backgroundColor: (item.color || '#10B981') + '20' }]}>
                    <Text style={[styles.categoryText, { color: item.color || '#10B981' }]}>{item.icon || 'Help'}</Text>
                </View>
                <Text style={[styles.queryDate, { color: colors.textSecondary }]}>v{editingFaqLegal?.version || '1.0'}</Text>
            </View>
        </View>
    );

    const renderReportItem = ({ item }) => (
        <View style={[styles.reportItem, { backgroundColor: colors.surface }]}>
            <View style={[styles.reportIcon, { backgroundColor: (item.type === 'Crop Analysis' || item.type === 'Soil Analysis' || item.type === 'Soil') ? '#ECFDF5' : item.type === 'Yield' ? '#EFF6FF' : '#FFF7ED' }]}>
                {(item.type === 'Crop Analysis' || item.type === 'Soil Analysis' || item.type === 'Soil') ? <Leaf size={24} color="#10B981" /> : item.type === 'Yield' ? <TrendingUp size={24} color="#3B82F6" /> : <AlertTriangle size={24} color="#F59E0B" />}
            </View>
            <View style={styles.reportContent}>
                <Text style={[styles.reportTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.reportDesc, { color: colors.textSecondary }]}>{item.details}</Text>
                <Text style={styles.reportDate}>{new Date(item.date).toLocaleDateString()} • {(item.type === 'Soil Analysis' || item.type === 'Soil') ? 'Crop Analysis' : item.type}</Text>
            </View>
        </View>
    );

    const renderAlertItem = ({ item }) => (
        <View style={[styles.queryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.queryHeader}>
                <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <View style={{ backgroundColor: colors.primary + '15', padding: 4, borderRadius: 6 }}>
                             <Bell size={12} color={colors.primary} />
                        </View>
                        <Text style={[styles.queryQuestion, { color: colors.text, marginBottom: 0 }]}>{item.title}</Text>
                    </View>
                    <Text style={[styles.queryAnswer, { color: colors.textSecondary }]} numberOfLines={2}>{item.message}</Text>
                </View>
                <View style={{ gap: 8 }}>
                    <TouchableOpacity 
                        onPress={() => {
                            setNewAlert(item);
                            setEditingAlertId(item._id);
                            setIsAddAlertVisible(true);
                        }} 
                        style={[styles.deleteBtn, { backgroundColor: isDark ? colors.inputBg : '#F1F5F9' }]}
                    >
                        <Edit2 size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteAlert(item._id)} style={[styles.deleteBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                        <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.queryFooter}>
                <View style={[styles.categoryBadge, { backgroundColor: item.language === 'en' ? '#DBEAFE' : '#FED7AA' }]}>
                    <Text style={[styles.categoryText, { color: item.language === 'en' ? '#1E40AF' : '#9A3412' }]}>{item.language === 'en' ? 'English' : 'Hindi'}</Text>
                </View>
                <Text style={[styles.queryDate, { color: colors.textSecondary }]}>Priority: {item.priority} • {item.type}</Text>
            </View>
        </View>
    );

    const renderDeletionRequestItem = ({ item }) => (
        <View style={[styles.appCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.appHeader}>
                <View style={[styles.userAvatar, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                    <Trash2 size={20} color="#EF4444" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.userName, { color: colors.text }]}>{item.userId?.name || 'Unknown User'}</Text>
                    <Text style={[styles.userEmail, { color: colors.textSecondary, fontSize: 11 }]}>{item.email}</Text>
                </View>
                <View style={[styles.roleBadge, { backgroundColor: item.status === 'pending' ? '#FEF3C7' : '#D1FAE5' }]}>
                    <Text style={[styles.roleText, { color: item.status === 'pending' ? '#B45309' : '#065F46', fontSize: 9, fontWeight: '900' }]}>{item.status.toUpperCase()}</Text>
                </View>
            </View>
            <View style={[tw`mt-4 bg-slate-50 p-4 rounded-2xl border border-slate-100`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                <Text style={[tw`text-[11px] font-medium italic leading-5`, { color: colors.textSecondary }]}>"{item.reason}"</Text>
            </View>
            {item.status === 'pending' && (
                <TouchableOpacity 
                    onPress={() => handleUpdateDeletionStatus(item._id, 'processed')} 
                    style={[tw`mt-4 flex-row items-center justify-center gap-2 bg-emerald-600 py-3 rounded-xl shadow-lg shadow-emerald-200`]}
                >
                    <Check size={16} color="#FFF" />
                    <Text style={tw`text-white font-black text-xs uppercase tracking-widest`}>Mark Processed</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    const renderApplicationItem = ({ item }) => (
        <View style={[styles.appCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.appHeader}>
                <View style={styles.userAvatar}>
                    <Text style={styles.userInitial}>{item.user?.name?.charAt(0) || 'U'}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.userName, { color: colors.text }]}>{item.user?.name || 'Unknown User'}</Text>
                    <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{item.user?.email || 'No Email'}</Text>
                </View>
            </View>
            <View style={styles.appDetails}>
                <View style={tw`flex-row items-center justify-between`}>
                    <View style={styles.detailRow}>
                        <FileText size={14} color={colors.textSecondary} />
                        <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.qualification} • {item.experience} yrs</Text>
                    </View>
                    {(() => {
                        const doc = (item.documents && item.documents[0]) || item.document || item.certificate;
                        if (!doc) return null;
                        return (
                            <TouchableOpacity 
                                onPress={() => {
                                    const baseUrl = API_URL.replace('/api', '');
                                    const docPath = doc.replace(/\\/g, '/');
                                    const docUrl = doc.startsWith('http') ? doc : `${baseUrl}/${docPath}`;
                                    Linking.openURL(docUrl);
                                }}
                                style={[tw`px-3 py-1.5 rounded-lg flex-row items-center gap-2`, { backgroundColor: colors.primary + '15' }]}
                            >
                                <TrendingUp size={12} color={colors.primary} />
                                <Text style={[tw`text-[10px] font-black uppercase`, { color: colors.primary }]}>View Certificate</Text>
                            </TouchableOpacity>
                        );
                    })()}
                </View>
            </View>
            <View style={styles.appActions}>
                <TouchableOpacity onPress={() => handleAppAction(item._id, 'approved')} style={[styles.appActionBtn, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                    <Check size={18} color="#10B981" />
                    <Text style={{ color: '#10B981', fontWeight: 'bold', fontSize: 12 }}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleAppAction(item._id, 'rejected')} style={[styles.appActionBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]}>
                    <X size={18} color="#EF4444" />
                    <Text style={{ color: '#EF4444', fontWeight: 'bold', fontSize: 12 }}>Reject</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderUserItem = ({ item }) => {
        const isEditing = editingUserId === item._id;

        return (
            <View style={styles.userCard}>
                <View style={styles.userHeader}>
                    <View style={styles.userAvatar}>
                        <Text style={styles.userInitial}>{item.name?.charAt(0)}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[styles.userName, { color: colors.text }]}>{item.name}</Text>
                        <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{item.email}</Text>
                    </View>
                    {!isEditing && (
                        <View style={[styles.roleBadge,
                        item.role === 'admin' ? styles.roleAdmin :
                            item.role === 'agronomist' ? styles.roleAgro : styles.roleUser
                        ]}>
                            <Text style={[styles.roleText,
                            item.role === 'admin' ? { color: '#EF4444' } :
                                item.role === 'agronomist' ? { color: '#8B5CF6' } : { color: (isDark ? colors.textSecondary : '#64748B') }
                            ]}>{item.role}</Text>
                        </View>
                    )}
                </View>

                {isEditing ? (
                    <View style={styles.editContainer}>
                        <Text style={[styles.editLabel, { color: colors.text }]}>Assign Role:</Text>
                        <View style={styles.roleButtons}>
                            {['user', 'agronomist', 'admin'].map(r => (
                                <TouchableOpacity
                                    key={r}
                                    style={[styles.roleSelectBtn, { backgroundColor: colors.inputBg }, editRole === r && styles.roleSelectBtnActive]}
                                    onPress={() => setEditRole(r)}
                                >
                                    <Text style={[styles.roleSelectText, { color: colors.textSecondary }, editRole === r && styles.roleSelectTextActive]}>{r}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={styles.editActions}>
                            <TouchableOpacity style={styles.saveBtn} onPress={() => handleUpdateRole(item._id)}>
                                <Save size={16} color="#FFF" />
                                <Text style={styles.saveBtnText}>Save</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.inputBg }]} onPress={() => setEditingUserId(null)}>
                                <X size={16} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.userActions}>
                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.inputBg }]} onPress={() => { setEditingUserId(item._id); setEditRole(item.role); }}>
                            <Edit2 size={16} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? '#450a0a' : '#FEF2F2' }]} onPress={() => handleDeleteUser(item._id)}>
                            <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                    </View>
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
                        <Text style={[styles.logoSubText, { color: colors.textSecondary }]}>Admin Portal</Text>
                    </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => setIsMenuOpen(true)} style={[styles.menuButton, { backgroundColor: colors.inputBg }]}>
                        <Menu size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>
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
                                    <View style={[styles.userAvatarMenu, user.photo && user.photo !== 'no-photo.jpg' ? { backgroundColor: 'transparent', borderWidth: 0 } : {}]}>
                                        {user.photo && user.photo !== 'no-photo.jpg' ? (
                                            <Image source={{ uri: user.photo }} style={{ width: '100%', height: '100%', borderRadius: 999 }} resizeMode="cover" />
                                        ) : (
                                            <Text style={styles.avatarText}>{user.name?.charAt(0).toUpperCase()}</Text>
                                        )}
                                    </View>
                                    <View>
                                        <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
                                        <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user.email}</Text>
                                        <Text style={styles.userRole}>Administrator</Text>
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

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('alerts'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#FEF2F2' }]}>
                                    <Bell size={20} color="#EF4444" />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Alerts Manager</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('faq'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <HelpCircle size={20} color={colors.primary} />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>FAQ Manager</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('reports'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <FileText size={20} color="#3B82F6" />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Reports</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('users'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <Users size={20} color="#10B981" />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>User Management</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('cures'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <Bug size={20} color="#DC2626" />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Disease Database</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('legal'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <Shield size={20} color={colors.primary} />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Legal Manager</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('deletion-requests'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <Trash2 size={20} color="#EF4444" />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Account Deletion</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); toggleTheme(); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    {isDark ? <Sun size={20} color="#FBBF24" /> : <Moon size={20} color="#64748B" />}
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>{isDark ? 'Light Mode' : 'Dark Mode'}</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); setActiveTab('system'); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? colors.background : '#F1F5F9' }]}>
                                    <Settings size={20} color={colors.primary} />
                                </View>
                                <Text style={[styles.menuItemText, { color: colors.text }]}>Settings</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={() => { setIsMenuOpen(false); logout(); }}>
                                <View style={[styles.menuIconBox, { backgroundColor: isDark ? '#450a0a' : '#FEE2E2' }]}>
                                    <LogOut size={20} color="#EF4444" />
                                </View>
                                <Text style={[styles.menuItemText, { color: '#EF4444' }]}>Logout</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <View style={styles.content}>
                {(loading && activeTab !== 'users' && activeTab !== 'verified' && activeTab !== 'requests') ? (
                    <SkeletonLoader count={4} />
                ) : (
                    <>
                        {activeTab === 'stats' && (
                            <ScrollView contentContainerStyle={styles.scrollContent}>
                                <View style={styles.grid}>
                                    {renderStatCard("Total Users", typeof stats.users === 'number' ? stats.users.toString() : stats.users, <Users size={24} color="#3B82F6" />, "#3B82F6", "#EFF6FF")}
                                    {renderStatCard("Alerts", alerts.length.toString(), <Bell size={24} color="#EF4444" />, "#EF4444", "#FEF2F2")}
                                    {renderStatCard("Verified Q&A", verifiedQueries.length.toString(), <Database size={24} color="#8B5CF6" />, "#8B5CF6", "#F3E8FF")}
                                    {renderStatCard("Disease Knowledge", diseaseCures.length.toString(), <Bug size={24} color="#10B981" />, "#10B981", "#ECFDF5")}
                                    {renderStatCard("Requests", applications.length.toString(), <AlertTriangle size={24} color="#F59E0B" />, "#F59E0B", "#FFFBEB")}
                                </View>

                                {/* System Status Card */}
                                <View style={[styles.systemStatusCard, { backgroundColor: isDark ? colors.surface : '#FFF', borderColor: colors.border, borderWidth: 1 }]}>
                                    <View>
                                        <Text style={[styles.systemStatusLabel, { color: colors.textSecondary }]}>System Status</Text>
                                        <Text style={[styles.systemStatusValue, { color: '#10B981' }]}>Healthy</Text>
                                    </View>
                                    <View style={[styles.systemStatusIcon, { backgroundColor: isDark ? colors.inputBg : '#ECFDF5' }]}>
                                        <Shield size={28} color="#10B981" />
                                    </View>
                                </View>

                                {/* Removed mockup logs */}
                            </ScrollView>
                        )}

                        {activeTab === 'alerts' && (
                            <View style={{ flex: 1 }}>
                                <View style={[styles.tabHeader, { flexDirection: 'column', alignItems: 'stretch', gap: 10 }]}>
                                    <Text style={styles.tabTitle}>System Broadcasts</Text>
                                    <TouchableOpacity 
                                        onPress={() => { setIsAddAlertVisible(!isAddAlertVisible); setEditingAlertId(null); setNewAlert({ type: 'general', title: '', message: '', icon: 'Bell', priority: 0, language: 'en' }); }} 
                                        style={[styles.addBtn, { width: '100%', height: 50, justifyContent: 'center', borderRadius: 12 }]}
                                    >
                                        <Plus size={20} color="#FFF" />
                                        <Text style={[styles.addBtnText, { fontSize: 14 }]}>Create New Broadcast Alert</Text>
                                    </TouchableOpacity>
                                </View>

                                <Modal
                                    visible={isAddAlertVisible}
                                    transparent={true}
                                    animationType="fade"
                                    onRequestClose={() => setIsAddAlertVisible(false)}
                                >
                                    <View style={styles.centeredModalOverlay}>
                                        <TouchableWithoutFeedback onPress={() => setIsAddAlertVisible(false)}>
                                            <View style={styles.modalBackdrop} />
                                        </TouchableWithoutFeedback>
                                        <View style={[styles.modalFormContainer, { backgroundColor: colors.surface }]}>
                                            <View style={styles.modalFormHeader}>
                                                <Text style={[styles.modalFormTitle, { color: colors.text }]}>{editingAlertId ? 'Update Alert' : 'Create New Alert'}</Text>
                                                <TouchableOpacity onPress={() => setIsAddAlertVisible(false)} style={styles.modalCloseBtn}>
                                                    <X size={20} color={colors.textSecondary} />
                                                </TouchableOpacity>
                                            </View>

                                            <ScrollView showsVerticalScrollIndicator={false}>
                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Alert Title</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="e.g., Heavy Rainfall Warning"
                                                        placeholderTextColor={colors.textSecondary}
                                                        value={newAlert.title}
                                                        onChangeText={(t) => setNewAlert({ ...newAlert, title: t })}
                                                    />
                                                </View>

                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Message Content</Text>
                                                    <TextInput
                                                        style={[styles.input, styles.textArea, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="Describe the alert in detail..."
                                                        placeholderTextColor={colors.textSecondary}
                                                        multiline
                                                        value={newAlert.message}
                                                        onChangeText={(t) => setNewAlert({ ...newAlert, message: t })}
                                                    />
                                                </View>

                                                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Language</Text>
                                                        <View style={{ backgroundColor: colors.inputBg, borderRadius: 12, overflow: 'hidden', flexDirection: 'row', padding: 4 }}>
                                                            {['en', 'hi'].map(l => (
                                                                <TouchableOpacity 
                                                                    key={l} 
                                                                    onPress={() => setNewAlert({ ...newAlert, language: l })} 
                                                                    style={{ 
                                                                        flex: 1,
                                                                        paddingVertical: 10, 
                                                                        backgroundColor: newAlert.language === l ? colors.primary : 'transparent',
                                                                        borderRadius: 8
                                                                    }}
                                                                >
                                                                    <Text style={{ color: newAlert.language === l ? '#FFF' : colors.text, fontSize: 12, fontWeight: 'bold', textAlign: 'center' }}>{l === 'en' ? 'English' : 'Hindi'}</Text>
                                                                </TouchableOpacity>
                                                            ))}
                                                        </View>
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Priority (0-10)</Text>
                                                        <TextInput
                                                            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                            keyboardType="numeric"
                                                            value={newAlert.priority.toString()}
                                                            onChangeText={(t) => setNewAlert({ ...newAlert, priority: parseInt(t, 10) || 0 })}
                                                        />
                                                    </View>
                                                </View>
                                            </ScrollView>

                                            <View style={styles.modalFormFooter}>
                                                <TouchableOpacity onPress={() => setIsAddAlertVisible(false)} style={[styles.modalActionBtn, { backgroundColor: colors.inputBg }]}>
                                                    <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={handleSaveAlert} style={[styles.modalActionBtn, { backgroundColor: colors.primary }]}>
                                                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{editingAlertId ? 'Update Alert' : 'Post Alert'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </Modal>

                                <FlatList
                                    data={alerts}
                                    renderItem={renderAlertItem}
                                    keyExtractor={item => item._id}
                                    contentContainerStyle={styles.listContent}
                                    refreshControl={
                                        <RefreshControl 
                                            refreshing={loading} 
                                            onRefresh={fetchAlerts} 
                                            colors={[colors.primary]} 
                                            tintColor={colors.primary}
                                            progressBackgroundColor={isDark ? colors.surface : '#FFF'}
                                        />
                                    }
                                    ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: '#94A3B8' }}>No active alerts found.</Text>}
                                />
                            </View>
                        )}

                        {activeTab === 'users' && (
                            <FlatList
                                data={users}
                                renderItem={renderUserItem}
                                keyExtractor={item => item._id}
                                contentContainerStyle={styles.listContent}
                                refreshing={loading}
                                onRefresh={fetchUsers}
                            />
                        )}

                        {activeTab === 'verified' && (
                            <View style={{ flex: 1 }}>
                                <View style={[styles.tabHeader, { flexDirection: 'column', alignItems: 'stretch', gap: 10 }]}>
                                    <Text style={styles.tabTitle}>Verified Research Q&A</Text>
                                    <TouchableOpacity 
                                        onPress={() => { setIsAddQueryVisible(!isAddQueryVisible); setEditingQueryId(null); setNewQuery({ question: '', answer: '', category: 'general', trendScore: 50 }); }} 
                                        style={[styles.addBtn, { width: '100%', height: 50, justifyContent: 'center', borderRadius: 12 }]}
                                    >
                                        <Plus size={20} color="#FFF" />
                                        <Text style={[styles.addBtnText, { fontSize: 14 }]}>Add New Verified Research Entry</Text>
                                    </TouchableOpacity>
                                </View>

                                <Modal
                                    visible={isAddQueryVisible}
                                    transparent={true}
                                    animationType="fade"
                                    onRequestClose={() => setIsAddQueryVisible(false)}
                                >
                                    <View style={styles.centeredModalOverlay}>
                                        <TouchableWithoutFeedback onPress={() => setIsAddQueryVisible(false)}>
                                            <View style={styles.modalBackdrop} />
                                        </TouchableWithoutFeedback>
                                        <View style={[styles.modalFormContainer, { backgroundColor: colors.surface }]}>
                                            <View style={styles.modalFormHeader}>
                                                <Text style={[styles.modalFormTitle, { color: colors.text }]}>{editingQueryId ? 'Update Query' : 'Add Trending Query'}</Text>
                                                <TouchableOpacity onPress={() => setIsAddQueryVisible(false)} style={styles.modalCloseBtn}>
                                                    <X size={20} color={colors.textSecondary} />
                                                </TouchableOpacity>
                                            </View>

                                            <ScrollView showsVerticalScrollIndicator={false}>
                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Question</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="e.g., How to improve rice yield?"
                                                        placeholderTextColor={colors.textSecondary}
                                                        value={newQuery.question}
                                                        onChangeText={(t) => setNewQuery({ ...newQuery, question: t })}
                                                    />
                                                </View>

                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Verified Answer</Text>
                                                    <TextInput
                                                        style={[styles.input, styles.textArea, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="Provide the scientific answer..."
                                                        placeholderTextColor={colors.textSecondary}
                                                        multiline
                                                        value={newQuery.answer}
                                                        onChangeText={(t) => setNewQuery({ ...newQuery, answer: t })}
                                                    />
                                                </View>

                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Trend Score (0-100)</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        keyboardType="numeric"
                                                        value={newQuery.trendScore?.toString() || "0"}
                                                        onChangeText={(t) => setNewQuery({ ...newQuery, trendScore: parseInt(t, 10) || 0 })}
                                                    />
                                                </View>
                                            </ScrollView>

                                            <View style={styles.modalFormFooter}>
                                                <TouchableOpacity onPress={() => setIsAddQueryVisible(false)} style={[styles.modalActionBtn, { backgroundColor: colors.inputBg }]}>
                                                    <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={handleCreateQuery} style={[styles.modalActionBtn, { backgroundColor: colors.primary }]}>
                                                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{editingQueryId ? 'Update' : 'Publish'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </Modal>

                                <FlatList
                                    data={verifiedQueries}
                                    renderItem={renderVerifiedQueryItem}
                                    keyExtractor={item => item._id}
                                    contentContainerStyle={styles.listContent}
                                    refreshControl={
                                        <RefreshControl 
                                            refreshing={loading} 
                                            onRefresh={fetchVerifiedQueries} 
                                            colors={[colors.primary]} 
                                            tintColor={colors.primary}
                                            progressBackgroundColor={isDark ? colors.surface : '#FFF'}
                                        />
                                    }
                                    ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: '#94A3B8' }}>No verified queries found.</Text>}
                                />
                            </View>
                        )}

                        {activeTab === 'reports' && (
                            <View style={{ flex: 1 }}>
                                <View style={styles.tabHeader}>
                                    <Text style={styles.tabTitle}>Performance Pulse</Text>
                                    <View style={{ flex: 1 }} />
                                    <View style={[tw`flex-row items-center gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-full`]}>
                                        <TrendingUp size={12} color="#10B981" />
                                        <Text style={[tw`text-[10px] font-black uppercase`, { color: '#10B981' }]}>System Feed</Text>
                                    </View>
                                </View>
                                <FlatList
                                    data={activities}
                                    renderItem={renderReportItem}
                                    keyExtractor={(item, index) => index.toString()}
                                    contentContainerStyle={styles.listContent}
                                    refreshControl={
                                        <RefreshControl 
                                            refreshing={loading} 
                                            onRefresh={fetchActivities} 
                                            colors={[colors.primary]} 
                                            tintColor={colors.primary}
                                            progressBackgroundColor={isDark ? colors.surface : '#FFF'}
                                        />
                                    }
                                    ListEmptyComponent={
                                        <View style={{ padding: 40, alignItems: 'center' }}>
                                            <FileText size={60} color={colors.textSecondary} opacity={0.2} />
                                            <Text style={{ color: colors.textSecondary, fontWeight: 'bold', marginTop: 10 }}>No activities recorded yet</Text>
                                        </View>
                                    }
                                />
                            </View>
                        )}

                        {activeTab === 'faq' && (
                            <View style={{ flex: 1 }}>
                                <View style={styles.tabHeader}>
                                    <View>
                                        <Text style={styles.tabTitle}>App Support FAQ</Text>
                                        <Text style={{ fontSize: 10, color: colors.textSecondary }}>Manage cloud-synced help entries</Text>
                                    </View>
                                    <TouchableOpacity style={styles.addBtn} onPress={() => { setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' }); setEditingFaqIdx(null); setIsAddFaqVisible(true); }}>
                                        <Plus size={16} color="#FFF" />
                                        <Text style={styles.addBtnText}>Add Entry</Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 10 }}>
                                    {['en', 'hi'].map(lang => (
                                        <TouchableOpacity 
                                            key={lang} 
                                            onPress={() => setSelectedFaqLang(lang)}
                                            style={[styles.roleSelectBtn, selectedFaqLang === lang && styles.roleSelectBtnActive, { flex: 1 }]}
                                        >
                                            <Text style={[styles.roleSelectText, selectedFaqLang === lang && styles.roleSelectTextActive, { textAlign: 'center' }]}>
                                                {lang === 'en' ? 'English' : 'Hindi'}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <FlatList
                                    data={faqItems}
                                    renderItem={renderFaqItem}
                                    keyExtractor={(_, index) => index.toString()}
                                    contentContainerStyle={styles.listContent}
                                    refreshControl={
                                        <RefreshControl 
                                            refreshing={loading} 
                                            onRefresh={() => fetchFaq(selectedFaqLang)} 
                                            colors={[colors.primary]} 
                                            tintColor={colors.primary}
                                            progressBackgroundColor={isDark ? colors.surface : '#FFF'}
                                        />
                                    }
                                    ListHeaderComponent={
                                        (faqItems.length > 0) && (
                                            <TouchableOpacity 
                                                style={[styles.saveBtn, { marginBottom: 15, borderRadius: 12, height: 45, marginHorizontal: 16 }]} 
                                                onPress={handleSyncFaq}
                                            >
                                                <UploadCloud size={18} color="#FFF" />
                                                <Text style={styles.saveBtnText}>{editingFaqLegal ? 'Sync FAQ to Cloud' : 'Initialize & Sync to Cloud'}</Text>
                                            </TouchableOpacity>
                                        )
                                    }
                                    ListEmptyComponent={
                                        <View style={{ padding: 40, alignItems: 'center' }}>
                                            <HelpCircle size={60} color={colors.textSecondary} opacity={0.2} />
                                            <Text style={{ color: colors.textSecondary, fontWeight: 'bold', marginTop: 10 }}>No entries found for {selectedFaqLang.toUpperCase()}</Text>
                                            <Text style={{ color: colors.textSecondary, fontSize: 12, textAlign: 'center', marginBottom: 20 }}>This cloud document hasn't been created yet.</Text>
                                            
                                            <TouchableOpacity 
                                                style={[tw`bg-emerald-600 px-6 py-3 rounded-xl flex-row items-center gap-2`]}
                                                onPress={() => {
                                                    setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
                                                    setEditingFaqIdx(null);
                                                    setIsAddFaqVisible(true);
                                                }}
                                            >
                                                <Plus size={18} color="#FFF" />
                                                <Text style={tw`text-white font-black text-xs uppercase`}>Create First {selectedFaqLang === 'hi' ? 'Hindi' : 'English'} Entry</Text>
                                            </TouchableOpacity>
                                        </View>
                                    }
                                />
                            </View>
                        )}

                        {activeTab === 'requests' && (
                            <View style={{ flex: 1 }}>
                                <View style={styles.tabHeader}>
                                    <Text style={styles.tabTitle}>Agronomist Requests</Text>
                                </View>
                                <FlatList
                                    data={applications}
                                    renderItem={renderApplicationItem}
                                    keyExtractor={item => item._id}
                                    contentContainerStyle={styles.listContent}
                                    refreshing={loading}
                                    onRefresh={fetchApplications}
                                    ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: '#94A3B8' }}>No pending applications.</Text>}
                                />
                            </View>
                        )}

                        {activeTab === 'cures' && (
                            <View style={{ flex: 1 }}>
                                <View style={[styles.tabHeader, { flexDirection: 'column', alignItems: 'stretch', gap: 10 }]}>
                                    <Text style={styles.tabTitle}>Disease Knowledge</Text>
                                    <TouchableOpacity 
                                        onPress={() => setIsAddCureVisible(!isAddCureVisible)} 
                                        style={[styles.addBtn, { width: '100%', height: 50, justifyContent: 'center', borderRadius: 12 }]}
                                    >
                                        <Plus size={20} color="#FFF" />
                                        <Text style={[styles.addBtnText, { fontSize: 14 }]}>Add New Disease Remedy</Text>
                                    </TouchableOpacity>
                                </View>

                                <Modal
                                    visible={isAddCureVisible}
                                    transparent={true}
                                    animationType="fade"
                                    onRequestClose={() => setIsAddCureVisible(false)}
                                >
                                    <View style={styles.centeredModalOverlay}>
                                        <TouchableWithoutFeedback onPress={() => setIsAddCureVisible(false)}>
                                            <View style={styles.modalBackdrop} />
                                        </TouchableWithoutFeedback>
                                        <View style={[styles.modalFormContainer, { backgroundColor: colors.surface }]}>
                                            <View style={styles.modalFormHeader}>
                                                <Text style={[styles.modalFormTitle, { color: colors.text }]}>{editingCureId ? 'Update Cure' : 'Add Disease Cure'}</Text>
                                                <TouchableOpacity onPress={() => setIsAddCureVisible(false)} style={styles.modalCloseBtn}>
                                                    <X size={20} color={colors.textSecondary} />
                                                </TouchableOpacity>
                                            </View>

                                            <ScrollView showsVerticalScrollIndicator={false}>
                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Disease Internal Name</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="e.g. rice_blast"
                                                        placeholderTextColor={colors.textSecondary}
                                                        value={newCure.diseaseName}
                                                        onChangeText={(t) => setNewCure({ ...newCure, diseaseName: t })}
                                                    />
                                                </View>

                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Display Name</Text>
                                                    <TextInput
                                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="e.g. Rice Blast"
                                                        placeholderTextColor={colors.textSecondary}
                                                        value={newCure.displayName}
                                                        onChangeText={(t) => setNewCure({ ...newCure, displayName: t })}
                                                    />
                                                </View>

                                                <View style={styles.formGroup}>
                                                    <Text style={[styles.formLabel, { color: colors.textSecondary }]}>Treatment Advice</Text>
                                                    <TextInput
                                                        style={[styles.input, styles.textArea, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                        placeholder="Detailed treatment steps..."
                                                        placeholderTextColor={colors.textSecondary}
                                                        multiline
                                                        value={newCure.treatment}
                                                        onChangeText={(t) => setNewCure({ ...newCure, treatment: t })}
                                                    />
                                                </View>
                                            </ScrollView>

                                            <View style={styles.modalFormFooter}>
                                                <TouchableOpacity onPress={() => setIsAddCureVisible(false)} style={[styles.modalActionBtn, { backgroundColor: colors.inputBg }]}>
                                                    <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>Cancel</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={handleSaveCure} style={[styles.modalActionBtn, { backgroundColor: colors.primary }]}>
                                                    <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{editingCureId ? 'Update' : 'Save'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </Modal>

                                <FlatList
                                    data={diseaseCures}
                                    renderItem={renderDiseaseCureItem}
                                    keyExtractor={item => item._id || item.diseaseName}
                                    contentContainerStyle={styles.listContent}
                                    refreshControl={
                                        <RefreshControl 
                                            refreshing={loading} 
                                            onRefresh={fetchDiseaseCures} 
                                            colors={[colors.primary]} 
                                            tintColor={colors.primary}
                                            progressBackgroundColor={isDark ? colors.surface : '#FFF'}
                                        />
                                    }
                                    ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: '#94A3B8' }}>No disease records found.</Text>}
                                />
                            </View>
                        )}

                        {activeTab === 'legal' && (
                            <View style={{ flex: 1 }}>
                                <View style={styles.tabHeader}>
                                    <Text style={styles.tabTitle}>Legal Content Manager</Text>
                                    <View style={{ flex: 1 }} />
                                    <Text style={[tw`text-[10px] font-black uppercase tracking-tighter`, { color: colors.textSecondary }]}>JSON CRUD Hub</Text>
                                </View>

                                {editingLegal ? (
                                    <ScrollView style={{ flex: 1 }} contentContainerStyle={tw`p-4`} showsVerticalScrollIndicator={false}>
                                        <View style={[styles.card, { backgroundColor: colors.surface, marginBottom: 20 }]}>
                                            <View style={[tw`flex-row justify-between items-center mb-4 pb-2 border-b`, { borderBottomColor: colors.border }]}>
                                                <View>
                                                    <Text style={[tw`text-lg font-black`, { color: colors.text }]}>{editingLegal.title}</Text>
                                                    <Text style={[tw`text-[10px] font-bold uppercase`, { color: colors.primary }]}>{editingLegal.type}</Text>
                                                </View>
                                                <TouchableOpacity 
                                                    onPress={() => setIsJsonMode(!isJsonMode)} 
                                                    style={[tw`px-3 py-1.5 rounded-lg border`, { backgroundColor: isJsonMode ? '#10B981' : 'transparent', borderColor: isJsonMode ? '#10B981' : colors.border }]}
                                                >
                                                    <Text style={[tw`text-[10px] font-black`, { color: isJsonMode ? '#FFF' : colors.textSecondary }]}>{isJsonMode ? 'USE VISUAL' : 'USE JSON'}</Text>
                                                </TouchableOpacity>
                                            </View>

                                            {isJsonMode ? (
                                                <TextInput
                                                    style={[styles.input, styles.textArea, { minHeight: 200, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 12 }]}
                                                    placeholder="Policy Content (JSON)"
                                                    multiline
                                                    value={legalJsonInput}
                                                    onChangeText={setLegalJsonInput}
                                                />
                                            ) : (
                                                <View>
                                                    {editingLegal.type === 'faq' ? (
                                                        <View>
                                                            <View style={[tw`p-4 rounded-2xl border mb-4`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                                                <Text style={[tw`text-[10px] font-black uppercase mb-2`, { color: colors.textSecondary }]}>{editingFaqIdx !== null ? 'Edit Item' : 'New FAQ'}</Text>
                                                                <TextInput 
                                                                    style={[styles.input, { marginBottom: 8 }]} 
                                                                    placeholder="Question" 
                                                                    value={newFaqItem.question} 
                                                                    onChangeText={t => setNewFaqItem({...newFaqItem, question: t})} 
                                                                />
                                                                <TextInput 
                                                                    style={[styles.input, { height: 80, textAlignVertical: 'top' }]} 
                                                                    placeholder="Answer" 
                                                                    multiline 
                                                                    value={newFaqItem.answer} 
                                                                    onChangeText={t => setNewFaqItem({...newFaqItem, answer: t})} 
                                                                />
                                                                <TouchableOpacity 
                                                                    onPress={() => {
                                                                        if (!newFaqItem.question || !newFaqItem.answer) return showToast('Fill all fields', 'warning');
                                                                        if (editingFaqIdx !== null) {
                                                                            const up = [...faqItems]; up[editingFaqIdx] = newFaqItem; setFaqItems(up); setEditingFaqIdx(null);
                                                                        } else { setFaqItems([...faqItems, newFaqItem]); }
                                                                        setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
                                                                    }}
                                                                    style={[tw`bg-emerald-600 p-3 rounded-xl items-center mt-3`]}
                                                                >
                                                                    <Text style={tw`text-white font-black text-xs uppercase`}>{editingFaqIdx !== null ? 'Update' : 'Add Item'}</Text>
                                                                </TouchableOpacity>
                                                            </View>
                                                            <View style={tw`gap-2`}>
                                                                {faqItems.map((f, i) => (
                                                                    <View key={i} style={[tw`flex-row items-center p-3 rounded-xl border`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                                                        <View style={tw`flex-1`}>
                                                                            <Text style={[tw`text-xs font-black`, { color: colors.text }]}>{f.question}</Text>
                                                                            <Text style={[tw`text-[10px]`, { color: colors.textSecondary }]} numberOfLines={1}>{f.answer}</Text>
                                                                        </View>
                                                                        <TouchableOpacity onPress={() => {setNewFaqItem(f); setEditingFaqIdx(i);}} style={tw`p-2`}><Edit2 size={14} color={colors.primary} /></TouchableOpacity>
                                                                        <TouchableOpacity onPress={() => setFaqItems(faqItems.filter((_, idx) => idx !== i))} style={tw`p-2`}><Trash2 size={14} color="#EF4444" /></TouchableOpacity>
                                                                    </View>
                                                                ))}
                                                            </View>
                                                        </View>
                                                    ) : (
                                                        <View>
                                                            <View style={[tw`flex-row justify-between items-center mb-4`]}>
                                                                <View>
                                                                    <Text style={[tw`text-[10px] font-black uppercase mb-1`, { color: colors.textSecondary }]}>Introduction</Text>
                                                                    <Text style={[tw`text-[10px]`, { color: colors.textSecondary }]}>Global text for this policy</Text>
                                                                </View>
                                                                <TouchableOpacity 
                                                                    style={[tw`flex-row items-center gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-full`]}
                                                                    onPress={() => {
                                                                        setNewSection({ title: '', body: '', subsections: [], list: [] });
                                                                        setEditingSectionIdx(null);
                                                                        setIsAddSectionVisible(true);
                                                                    }}
                                                                >
                                                                    <Plus size={12} color="#10B981" />
                                                                    <Text style={[tw`text-[10px] font-black uppercase`, { color: '#10B981' }]}>Add Section</Text>
                                                                </TouchableOpacity>
                                                            </View>

                                                            <TextInput 
                                                                style={[styles.input, { height: 60, textAlignVertical: 'top', marginBottom: 12 }]} 
                                                                placeholder="Intro text..." 
                                                                multiline 
                                                                value={legalIntroduction} 
                                                                onChangeText={setLegalIntroduction} 
                                                            />

                                                            <Modal visible={isAddSectionVisible} transparent animationType="slide">
                                                                <TouchableWithoutFeedback onPress={() => setIsAddSectionVisible(false)}>
                                                                    <View style={styles.modalOverlay}>
                                                                        <TouchableWithoutFeedback>
                                                                            <View style={[styles.sideMenu, { width: '100%', height: 'auto', borderTopLeftRadius: 30, borderTopRightRadius: 30, bottom: 0, position: 'absolute' }]}>
                                                                                <View style={styles.sideMenuHeader}>
                                                                                    <Text style={styles.sideMenuTitle}>{editingSectionIdx !== null ? 'Edit Section' : 'Add Section'}</Text>
                                                                                    <TouchableOpacity style={styles.closeButton} onPress={() => setIsAddSectionVisible(false)}>
                                                                                        <X size={20} color={colors.text} />
                                                                                    </TouchableOpacity>
                                                                                </View>

                                                                                <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
                                                                                    <Text style={styles.editLabel}>Section Title</Text>
                                                                                    <TextInput 
                                                                                        style={[styles.input, { marginBottom: 16 }]} 
                                                                                        placeholder="Enter title (e.g. Data We Collect)" 
                                                                                        value={newSection.title} 
                                                                                        onChangeText={t => setNewSection({...newSection, title: t})} 
                                                                                    />
                                                                                    <Text style={styles.editLabel}>Section Content</Text>
                                                                                    <TextInput 
                                                                                        style={[styles.input, { height: 150, textAlignVertical: 'top', marginBottom: 20 }]} 
                                                                                        placeholder="Enter detailed content..." 
                                                                                        multiline 
                                                                                        value={newSection.body} 
                                                                                        onChangeText={t => setNewSection({...newSection, body: t})} 
                                                                                    />
                                                                                    
                                                                                    <TouchableOpacity 
                                                                                        onPress={() => {
                                                                                            if (!newSection.title) return showToast('Title required', 'warning');
                                                                                            if (editingSectionIdx !== null) {
                                                                                                const up = [...legalSections]; up[editingSectionIdx] = newSection; setLegalSections(up); setEditingSectionIdx(null);
                                                                                            } else { setLegalSections([...legalSections, newSection]); }
                                                                                            setNewSection({ title: '', body: '', subsections: [], list: [] });
                                                                                            setIsAddSectionVisible(false);
                                                                                        }}
                                                                                        style={[tw`bg-emerald-600 p-4 rounded-2xl items-center mb-4`]}
                                                                                    >
                                                                                        <Text style={tw`text-white font-black text-xs uppercase tracking-widest`}>{editingSectionIdx !== null ? 'Update Section' : 'Publish Section'}</Text>
                                                                                    </TouchableOpacity>
                                                                                </ScrollView>
                                                                            </View>
                                                                        </TouchableWithoutFeedback>
                                                                    </View>
                                                                </TouchableWithoutFeedback>
                                                            </Modal>

                                                            <View style={tw`gap-2`}>
                                                                {legalSections.map((s, i) => (
                                                                    <View key={i} style={[tw`flex-row items-center p-3 rounded-xl border`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                                                        <View style={tw`flex-1`}>
                                                                            <Text style={[tw`text-xs font-black`, { color: colors.text }]}>{s.title}</Text>
                                                                            <Text style={[tw`text-[10px]`, { color: colors.textSecondary }]} numberOfLines={1}>{s.body}</Text>
                                                                        </View>
                                                                        <TouchableOpacity onPress={() => {setNewSection(s); setEditingSectionIdx(i); setIsAddSectionVisible(true);}} style={tw`p-2`}><Edit2 size={14} color={colors.primary} /></TouchableOpacity>
                                                                        <TouchableOpacity onPress={() => setLegalSections(legalSections.filter((_, idx) => idx !== i))} style={tw`p-2`}><Trash2 size={14} color="#EF4444" /></TouchableOpacity>
                                                                    </View>
                                                                ))}
                                                            </View>
                                                        </View>
                                                    )}
                                                </View>
                                            )}

                                            <View style={tw`flex-row gap-2 mt-4`}>
                                                <TouchableOpacity 
                                                    onPress={() => setEditingLegal(null)} 
                                                    style={[tw`flex-1 bg-slate-100 p-2.5 rounded-xl items-center justify-center`]}
                                                >
                                                    <Text style={[tw`text-slate-600 font-black uppercase tracking-tighter`, { fontSize: 10 }]}>Discard</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity 
                                                    onPress={handleSaveLegalContent} 
                                                    style={[tw`flex-1 bg-emerald-600 p-2.5 rounded-xl items-center justify-center`]}
                                                >
                                                    <Text style={[tw`text-white font-black uppercase tracking-tighter`, { fontSize: 10 }]}>Sync Cloud Portal</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                        <View style={{ height: 100 }} />
                                    </ScrollView>
                                ) : (
                                    <FlatList
                                        data={legalContents}
                                        renderItem={renderLegalItem}
                                        keyExtractor={item => item.type}
                                        contentContainerStyle={styles.listContent}
                                        refreshing={loading}
                                        onRefresh={fetchLegalContents}
                                        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: '#94A3B8' }}>No policies detected.</Text>}
                                    />
                                )}
                            </View>
                        )}

                        {activeTab === 'deletion-requests' && (
                            <View style={{ flex: 1 }}>
                                <View style={styles.tabHeader}>
                                    <Text style={styles.tabTitle}>Account Deletions</Text>
                                    <View style={{ flex: 1 }} />
                                    <Trash2 size={20} color="#EF4444" />
                                </View>
                                <FlatList
                                    data={deletionRequests}
                                    renderItem={renderDeletionRequestItem}
                                    keyExtractor={item => item._id}
                                    contentContainerStyle={styles.listContent}
                                    refreshing={loading}
                                    onRefresh={fetchDeletionRequests}
                                    ListEmptyComponent={
                                        <View style={{ padding: 40, alignItems: 'center' }}>
                                            <Shield size={60} color={colors.textSecondary} opacity={0.2} />
                                            <Text style={{ color: colors.textSecondary, fontWeight: 'bold', marginTop: 10 }}>No pending requests</Text>
                                        </View>
                                    }
                                />
                            </View>
                        )}

                        {activeTab === 'system' && (
                            <ScrollView contentContainerStyle={styles.scrollContent}>
                                {/* Regional Productivity */}
                                <Text style={[styles.sectionTitle, { marginTop: 24, color: colors.text }]}>Regional Productivity (Tons/Ha)</Text>
                                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                    <View style={styles.chartContainer}>
                                        <View style={styles.chartYAxis}>
                                            {[5, 4, 3, 2, 1, 0].map(v => (
                                                <Text key={v} style={[styles.chartYLabel, { color: colors.textSecondary }]}>{v}</Text>
                                            ))}
                                        </View>
                                        <View style={styles.chartBarsArea}>
                                            {[5, 4, 3, 2, 1, 0].map(v => (
                                                <View key={`grid-${v}`} style={[styles.chartGridLine, { bottom: `${(v / 5) * 100}%`, backgroundColor: colors.border }]} />
                                            ))}
                                            {[
                                                { label: 'PB', value: 4.2 },
                                                { label: 'HR', value: 3.8 },
                                                { label: 'UP', value: 3.5 },
                                                { label: 'MH', value: 2.9 },
                                                { label: 'TS', value: 3.3 },
                                            ].map((item, index) => (
                                                <View key={item.label} style={styles.chartBarCol}>
                                                    <View style={styles.chartBarWrapper}>
                                                        <View style={[
                                                            styles.chartBar,
                                                            {
                                                                height: `${(item.value / 5) * 100}%`,
                                                                backgroundColor: index % 2 === 0 ? '#10B981' : '#3B82F6',
                                                                opacity: 0.8,
                                                            }
                                                        ]}>
                                                            <Text style={[styles.chartBarValue, { fontSize: 8 }]}>{item.value}</Text>
                                                        </View>
                                                    </View>
                                                    <Text style={[styles.chartXLabel, { color: colors.textSecondary }]}>{item.label}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                </View>

                                {/* AI Model Performance */}
                                <Text style={[styles.sectionTitle, { marginTop: 20, color: colors.text }]}>AI Model Performance</Text>
                                <View style={[styles.card, { backgroundColor: colors.surface, borderLeftWidth: 4, borderLeftColor: '#10B981', borderColor: colors.border }]}>
                                    <View style={styles.cardRow}>
                                        <Activity size={24} color="#10B981" />
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.cardTitle, { color: colors.text }]}>Core Engine Metrics</Text>
                                            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>Real-time accuracy & latency telemetry</Text>
                                        </View>
                                    </View>

                                    <View style={styles.metricsGrid}>
                                        <View style={[styles.metricItem, { backgroundColor: colors.inputBg }]}>
                                            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Accuracy</Text>
                                            <Text style={[styles.metricValue, { color: '#10B981' }]}>94.2%</Text>
                                        </View>
                                        <View style={[styles.metricItem, { backgroundColor: colors.inputBg }]}>
                                            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Latency</Text>
                                            <Text style={[styles.metricValue, { color: '#10B981' }]}>85ms</Text>
                                        </View>
                                        <View style={[styles.metricItem, { backgroundColor: colors.inputBg }]}>
                                            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Uptime</Text>
                                            <Text style={[styles.metricValue, { color: '#8B5CF6' }]}>99.9%</Text>
                                        </View>
                                    </View>
                                </View>

                                {/* Agronomist Application Trends */}
                                <Text style={[styles.sectionTitle, { marginTop: 20, color: colors.text }]}>Agronomist Requests (6mo)</Text>
                                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                    <View style={styles.chartContainer}>
                                        <View style={styles.chartYAxis}>
                                            {[30, 20, 10, 0].map(v => (
                                                <Text key={v} style={[styles.chartYLabel, { color: colors.textSecondary }]}>{v}</Text>
                                            ))}
                                        </View>
                                        <View style={styles.chartBarsArea}>
                                            {[30, 20, 10, 0].map(v => (
                                                <View key={`grid-${v}`} style={[styles.chartGridLine, { bottom: `${(v / 30) * 100}%`, backgroundColor: colors.border }]} />
                                            ))}
                                            {[
                                                { label: 'Jan', value: 4 },
                                                { label: 'Feb', value: 9 },
                                                { label: 'Mar', value: 14 },
                                                { label: 'Apr', value: 10 },
                                                { label: 'May', value: 22 },
                                                { label: 'Jun', value: 30 },
                                            ].map((item, index) => (
                                                <View key={item.label} style={styles.chartBarCol}>
                                                    <View style={styles.chartBarWrapper}>
                                                        <View style={[
                                                            styles.chartBar,
                                                            {
                                                                height: `${(item.value / 30) * 100}%`,
                                                                backgroundColor: index === 5 ? '#059669' : '#10B981',
                                                                opacity: 0.6 + (index * 0.08),
                                                            }
                                                        ]}>
                                                            <Text style={styles.chartBarValue}>{item.value}</Text>
                                                        </View>
                                                    </View>
                                                    <Text style={[styles.chartXLabel, { color: colors.textSecondary }]}>{item.label}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                </View>

                                <Text style={[styles.sectionTitle, { marginTop: 20, color: colors.text }]}>Chatbot Configuration</Text>
                                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                    <View style={styles.cardRow}>
                                        <Settings size={24} color="#6366F1" />
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily Chat Limit (Per User)</Text>
                                            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>Set the max queries allowed per 24 hours.</Text>
                                        </View>
                                    </View>
                                    <View style={{ flexDirection: 'row', gap: 10 }}>
                                        <TextInput
                                            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                            value={chatLimitInput}
                                            onChangeText={setChatLimitInput}
                                            keyboardType="numeric"
                                            placeholder="Limit"
                                            placeholderTextColor={colors.textSecondary}
                                        />
                                        <TouchableOpacity style={[styles.actionButton, { width: 120, height: 50 }]} onPress={handleUpdateSettings}>
                                            <Save size={16} color="#FFF" />
                                            <Text style={styles.actionButtonText}>Update</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <Text style={[styles.sectionTitle, { marginTop: 20, color: colors.text }]}>AI Model Management</Text>
                                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                    <View style={styles.cardRow}>
                                        <Database size={24} color="#3B82F6" />
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.cardTitle, { color: colors.text }]}>Crop Recommendation Engine</Text>
                                            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>v1.2.0 | Last trained: 2 days ago</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity style={[styles.actionButton, { alignSelf: 'flex-start' }]} onPress={handleRetrain}>
                                        <Play size={16} color="#FFF" fill="white" />
                                        <Text style={styles.actionButtonText}>Retrain Model</Text>
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        )}
                    </>
                )}
            </View>

            {/* Add/Edit FAQ Modal */}
            <Modal visible={isAddFaqVisible} transparent animationType="slide">
                <TouchableWithoutFeedback onPress={() => setIsAddFaqVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={[styles.sideMenu, { width: '100%', height: 'auto', borderTopLeftRadius: 30, borderTopRightRadius: 30, bottom: 0, position: 'absolute' }]}>
                                <View style={styles.sideMenuHeader}>
                                    <Text style={styles.sideMenuTitle}>{editingFaqIdx !== null ? 'Edit FAQ' : 'Add FAQ'}</Text>
                                    <TouchableOpacity style={styles.closeButton} onPress={() => setIsAddFaqVisible(false)}>
                                        <X size={20} color={colors.text} />
                                    </TouchableOpacity>
                                </View>
                                
                                <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
                                    <Text style={styles.editLabel}>Question</Text>
                                    <TextInput
                                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                        value={newFaqItem.question}
                                        onChangeText={(text) => setNewFaqItem({ ...newFaqItem, question: text })}
                                        placeholder="Enter question"
                                        placeholderTextColor={colors.textSecondary}
                                    />
                                    
                                    <Text style={[styles.editLabel, { marginTop: 15 }]}>Answer</Text>
                                    <TextInput
                                        style={[styles.input, styles.textArea, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                        value={newFaqItem.answer}
                                        onChangeText={(text) => setNewFaqItem({ ...newFaqItem, answer: text })}
                                        placeholder="Enter detailed answer"
                                        placeholderTextColor={colors.textSecondary}
                                        multiline
                                    />

                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.editLabel}>Icon Name</Text>
                                            <TextInput
                                                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                value={newFaqItem.icon}
                                                onChangeText={(text) => setNewFaqItem({ ...newFaqItem, icon: text })}
                                                placeholder="HelpCircle, Sprout, etc."
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.editLabel}>Hex Color</Text>
                                            <TextInput
                                                style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                                                value={newFaqItem.color}
                                                onChangeText={(text) => setNewFaqItem({ ...newFaqItem, color: text })}
                                                placeholder="#10B981"
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                        </View>
                                    </View>

                                    <TouchableOpacity 
                                        style={[styles.saveBtn, { marginTop: 30, height: 50, borderRadius: 15 }]} 
                                        onPress={() => {
                                            if (!newFaqItem.question || !newFaqItem.answer) return showToast('Fill all fields', 'warning');
                                            if (editingFaqIdx !== null) {
                                                const updated = [...faqItems];
                                                updated[editingFaqIdx] = newFaqItem;
                                                setFaqItems(updated);
                                                showToast('Item updated locally', 'info');
                                            } else {
                                                setFaqItems([...faqItems, newFaqItem]);
                                                showToast('Added to list', 'info');
                                            }
                                            setIsAddFaqVisible(false);
                                        }}
                                    >
                                        <Check size={20} color="#FFF" />
                                        <Text style={styles.saveBtnText}>Confirm Changes</Text>
                                    </TouchableOpacity>
                                    <View style={{ height: 40 }} />
                                </ScrollView>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
            {/* Bottom Navigation Bar */}
            <View style={[{ backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, paddingBottom: Platform.OS === 'ios' ? 10 : 2, paddingTop: 6, flexDirection: 'row' }]}>
                    {[
                        { id: 'stats', label: 'Stats', icon: <Activity size={22} /> },
                        { id: 'verified', label: 'Q&A', icon: <Database size={22} /> },
                        { id: 'requests', label: 'Requests', icon: <UserPlus size={22} /> },
                        { id: 'legal', label: 'Legal', icon: <Shield size={22} /> },
                        { 
                            id: 'profile', 
                            label: 'Profile', 
                            icon: user && user.photo && user.photo !== 'no-photo.jpg' ? (
                                <Image source={{ uri: user.photo }} style={{ width: 22, height: 22, borderRadius: 11 }} />
                            ) : (
                                <User size={22} />
                            )
                        }
                    ].map(tab => {
                        const isActive = activeTab === tab.id;
                        return (
                            <TouchableOpacity 
                                key={tab.id}
                                onPress={() => {
                                    if (tab.id === 'profile') {
                                        navigation.navigate('Profile');
                                        return;
                                    }
                                    setActiveTab(tab.id);
                                }}
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    paddingVertical: 4,
                                }}
                            >
                                <View style={{ marginBottom: 3 }}>
                                    {React.cloneElement(tab.icon, { 
                                        color: isActive ? colors.primary : colors.textSecondary,
                                        size: 22
                                    })}
                                </View>
                                <Text style={{
                                    fontSize: 10,
                                    fontWeight: '700',
                                    color: isActive ? colors.primary : colors.textSecondary,
                                }}>
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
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

    // Side Menu Styles
    modalOverlay: { width: '100%', height: '100%', flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', flexDirection: 'row', justifyContent: 'flex-end' },
    modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    sideMenu: { width: '85%', backgroundColor: colors.surface, height: '100%', padding: 20, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, shadowColor: "#000", elevation: 10 },
    sideMenuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingTop: 10 },
    sideMenuTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
    closeButton: { padding: 8, backgroundColor: colors.inputBg, borderRadius: 12 },
    menuItems: { gap: 8 },
    userInfoContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20, padding: 12, backgroundColor: colors.inputBg, borderRadius: 16 },
    userAvatarMenu: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
    userRole: { fontSize: 11, color: '#059669', fontWeight: 'bold', textTransform: 'uppercase', marginTop: 2 },
    menuDivider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
    menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 12 },
    menuIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    menuItemText: { fontSize: 15, fontWeight: '600', color: colors.text },
    bottomNavProfile: { marginBottom: 2 },

    content: { flex: 1 },
    scrollContent: { padding: 20 },
    listContent: { padding: 16 },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
    systemStatusCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.surface,
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
        shadowColor: isDark ? '#000' : '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    systemStatusLabel: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: 6 },
    systemStatusValue: { fontSize: 22, fontWeight: '800', color: '#10B981' },
    systemStatusIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5', alignItems: 'center', justifyContent: 'center' },
    statCard: { width: '48%', padding: 16, borderRadius: 16, marginBottom: 4, backgroundColor: colors.surface },
    statIconContainer: { width: 40, height: 40, borderRadius: 10, backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    statValue: { fontSize: 20, fontWeight: '800', marginBottom: 4, color: colors.text },
    statLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },

    sectionHeader: { marginBottom: 12, marginTop: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 },

    logContainer: { backgroundColor: '#1E293B', padding: 16, borderRadius: 12 },
    logText: { color: '#4ADE80', fontFamily: 'monospace', fontSize: 10, marginBottom: 4 },

    // User List Styles
    userCard: { backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    userHeader: { flexDirection: 'row', alignItems: 'center' },
    userAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.inputBg, alignItems: 'center', justifyContent: 'center' },
    userInitial: { fontSize: 16, fontWeight: 'bold', color: colors.textSecondary },
    userName: { fontSize: 14, fontWeight: '700', color: colors.text },
    userEmail: { fontSize: 12, color: colors.textSecondary },
    roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
    roleAdmin: { backgroundColor: isDark ? 'rgba(254, 226, 226, 0.2)' : '#FEF2F2' },
    roleAgro: { backgroundColor: isDark ? 'rgba(243, 232, 255, 0.2)' : '#F3E8FF' },
    roleUser: { backgroundColor: isDark ? 'rgba(241, 245, 249, 0.2)' : '#F1F5F9' },
    roleText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', color: colors.text },

    userActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
    actionBtn: { padding: 6 },

    editContainer: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.inputBg, borderRadius: 12, padding: 12 },
    editLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 },
    roleButtons: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    roleSelectBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    roleSelectBtnActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
    roleSelectText: { fontSize: 12, color: colors.textSecondary },
    roleSelectTextActive: { color: '#FFF', fontWeight: 'bold' },
    editActions: { flexDirection: 'row', gap: 8 },
    saveBtn: { flex: 1, backgroundColor: '#10B981', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 8, borderRadius: 6, gap: 4 },
    saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
    cancelBtn: { padding: 8, backgroundColor: colors.inputBg, borderRadius: 6 },

    // Verified Query Styles
    tabHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
    tabTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
    addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B981', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
    addBtnText: { color: '#FFF', fontWeight: '600', fontSize: 12 },
    addForm: { margin: 20, padding: 16, backgroundColor: colors.surface, borderRadius: 12, elevation: 2 },
    formActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 12 },
    queryCard: { backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#3B82F6', elevation: 1 },
    queryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    queryQuestion: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 4 },
    queryAnswer: { fontSize: 12, color: colors.textSecondary },
    deleteBtn: { padding: 4 },
    queryFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
    categoryBadge: { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
    categoryText: { color: '#3B82F6', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
    queryDate: { fontSize: 10, color: colors.textSecondary },
    textArea: { height: 80, textAlignVertical: 'top' },

    // App Request Styles
    appCard: { backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginBottom: 12, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    appHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    appDetails: { marginBottom: 12 },
    detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    detailText: { color: colors.textSecondary, fontSize: 12 },
    appActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
    appActionBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, gap: 4 },

    // Chart Styles
    chartContainer: { flexDirection: 'row', height: 200, paddingTop: 8 },
    chartYAxis: { width: 30, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 6, paddingBottom: 20 },
    chartYLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600' },
    chartBarsArea: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: 20, position: 'relative' },
    chartGridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.border },
    chartBarCol: { alignItems: 'center', flex: 1 },
    chartBarWrapper: { width: '60%', height: 160, justifyContent: 'flex-end' },
    chartBar: { width: '100%', borderTopLeftRadius: 6, borderTopRightRadius: 6, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 4, minHeight: 20 },
    chartBarValue: { fontSize: 9, fontWeight: 'bold', color: '#FFF' },
    chartXLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600', marginTop: 6 },

    // System Tab
    card: { backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginBottom: 16, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    cardRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 16 },
    cardTitle: { fontSize: 14, fontWeight: 'bold', color: colors.text },
    cardSubtitle: { fontSize: 12, color: colors.textSecondary },
    actionButton: { backgroundColor: '#10B981', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 8, gap: 8 },
    actionButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },

    // Reports Styles
    reportItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 16, borderRadius: 20, marginBottom: 12, elevation: 1 },
    reportIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    reportContent: { flex: 1 },
    reportTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
    reportDesc: { fontSize: 12, lineHeight: 18 },
    reportDate: { fontSize: 10, color: '#10B981', fontWeight: 'bold', marginTop: 4, textTransform: 'uppercase' },

    input: { flex: 1, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 10, backgroundColor: '#F8FAFC', color: '#0F172A', marginBottom: 10 },

    metricsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    metricItem: {
        alignItems: 'center',
    },
    metricLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    metricValue: {
        fontSize: 16,
        fontWeight: '900',
    },

    bottomNav: { flexDirection: 'row', backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 10 },
    navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    navText: { fontSize: 10, color: '#94A3B8', marginTop: 2, fontWeight: '600' },
    navTextActive: { color: '#10B981' },

    // Modal Form Styles
    centeredModalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'center', alignItems: 'center' },
    modalFormContainer: {
        width: '94%',
        maxHeight: '85%',
        borderRadius: 24,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    modalFormHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },
    modalFormTitle: {
        fontSize: 18,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    modalCloseBtn: {
        padding: 6,
        backgroundColor: colors.inputBg,
        borderRadius: 10
    },
    formGroup: {
        marginBottom: 16
    },
    formLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 6,
        marginLeft: 4
    },
    modalFormFooter: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: colors.border
    },
    modalActionBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    }
});

export default AdminDashboardScreen;
