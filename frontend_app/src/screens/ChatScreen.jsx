import React, { useState, useCallback, useRef, useEffect, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Image, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Send, Sparkles, TrendingUp, CheckCircle, Download, HelpCircle, X } from 'lucide-react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { API_URL } from '../config';
import { usePdf } from '../context/PdfContext';

const CHAT_API_URL = `${API_URL}/chat`;

const FALLBACK_SUGGESTIONS = [
    { question: "What will be best crop selection in post winter season?" },
    { question: "How to identify late blight in potato plants?" },
    { question: "Current market rates for Wheat in Uttar Pradesh mandis?" },
    { question: "Recommended irrigation schedule for dry soil?" }
];

const ChatScreen = ({ navigation }) => {
    const { user, token } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const { translations } = useLanguage();
    const { showToast } = useToast();
    const { downloadReport } = usePdf();
    const t = useMemo(() => translations?.chat || {}, [translations]);
    
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [isExpertModalOpen, setIsExpertModalOpen] = useState(false);
    const [expertQuery, setExpertQuery] = useState('');
    const [submittingQuery, setSubmittingQuery] = useState(false);
    const flatListRef = useRef(null);

    const isFarmer = !user?.role || user?.role === 'farmer' || user?.role === 'user';
    const fetchSuggestions = useCallback(async () => {
        try {
            const res = await axios.get(`${CHAT_API_URL}/suggestions`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (res.data.success && res.data.data.length > 0) {
                setSuggestions(res.data.data);
            } else {
                setSuggestions(FALLBACK_SUGGESTIONS);
            }
        } catch (err) {
            console.log("Suggestions fetch error", err);
            setSuggestions(FALLBACK_SUGGESTIONS);
        }
    }, [token]);

    useEffect(() => {
        setMessages([]);
        setSuggestions([]);
        setInput('');
        setLoading(false);
        fetchSuggestions();
    }, [user?._id, user?.role, fetchSuggestions]);

    useEffect(() => {
        fetchSuggestions();
    }, [fetchSuggestions]);

    const handleSend = async (textToSend = input) => {
        if (!textToSend.trim() || loading) return;

        const userMsg = { id: Date.now().toString(), text: textToSend, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        const currentInput = textToSend;
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post(CHAT_API_URL, { message: currentInput }, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });

            const aiMsg = {
                id: (Date.now() + 1).toString(),
                text: res.data.reply,
                sender: 'ai',
                source: res.data.source // verified_db or verified_cache
            };
            setMessages(prev => [...prev, aiMsg]);

        } catch (error) {
            console.error("Chat Error:", error);
            const errorText = error.response?.data?.error || t.error || "Connection error. Please try again.";
            
            // Show toast for rate limit
            if (error.response?.status === 429) {
                showToast("Daily Chat Limit Reached. Renewals occur every 24 hours.", "error");
            }

            const errorMsg = {
                id: (Date.now() + 1).toString(),
                text: errorText,
                sender: 'ai',
                isError: true,
                suggestions: error.response?.data?.suggestion || []
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (msg) => {
        const msgIndex = messages.findIndex(m => m.id === msg.id);
        const userQuestion = messages.slice(0, msgIndex).reverse().find(m => m.sender === 'user')?.text || "AI Research Query";
        
        showToast("Generating PDF...", "info");
        await downloadReport({ question: userQuestion, answer: msg.text }, 'chat');
    };

    const submitExpertQuery = async () => {
        if (!expertQuery.trim()) return;
        setSubmittingQuery(true);
        try {
            await axios.post(`${API_URL}/queries`, { question: expertQuery }, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            showToast("Query sent successfully to Agronomist Panel!", "success");
            setIsExpertModalOpen(false);
            setExpertQuery('');
        } catch (err) {
            console.error(err);
            if (err.response?.status === 403) {
                showToast("Premium Feature: You can only ask 5 questions per account. Upgrades coming soon!", "warning");
            } else {
                const errorText = err.response?.data?.error || "Failed to send query. Try again.";
                showToast(errorText, "error");
            }
        } finally {
            setSubmittingQuery(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={{ marginBottom: 12 }}>
            <View style={[
                styles.messageBubble,
                item.sender === 'user' ? styles.userBubble : [styles.aiBubble, { backgroundColor: colors.surface, borderColor: colors.border }],
                item.isError && styles.errorBubble
            ]}>
                <Text style={[
                    styles.messageText,
                    item.sender === 'user' ? styles.userText : { color: colors.text },
                    item.isError && styles.errorText
                ]}>{item.text}</Text>

                {item.sender === 'ai' && !item.isError && (
                    <TouchableOpacity 
                        style={styles.downloadBtn} 
                        onPress={() => handleDownload(item)}
                    >
                        <Download size={16} color={colors.primary} />
                        <Text style={[styles.downloadText, { color: colors.primary }]}>Download PDF</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Verified Badge */}
            {(item.source === 'verified_cache' || item.source === 'verified_db') && (
                <View style={styles.verifiedBadge}>
                    <CheckCircle size={12} color="#10B981" />
                    <Text style={styles.verifiedText}>{t.verified || "Verified Answer"}</Text>
                </View>
            )}

            {/* Error Suggestions */}
            {item.suggestions && item.suggestions.length > 0 && (
                <View style={{ marginTop: 8, paddingLeft: 8 }}>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.textSecondary, marginBottom: 6 }}>{t.verifiedSource || "Suggested Verified Answers:"}</Text>
                    {item.suggestions.map((sug, idx) => (
                        <TouchableOpacity
                            key={idx}
                            style={{ backgroundColor: colors.surface, padding: 10, borderRadius: 8, marginBottom: 6, borderWidth: 1, borderColor: colors.border }}
                            onPress={() => handleSend(sug.question)}
                        >
                            <Text style={{ fontSize: 13, color: colors.text, fontWeight: '600' }}>{sug.question}</Text>
                            <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{sug.answer.substring(0, 50)}...</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );

    const TypingIndicator = () => (
        <View style={{ marginBottom: 12, alignSelf: 'flex-start' }}>
            <View style={[styles.aiBubble, { backgroundColor: colors.surface, borderColor: colors.border, padding: 12, flexDirection: 'row', gap: 4, alignItems: 'center' }]}>
                <View style={[styles.dot, { backgroundColor: colors.textSecondary }]} />
                <View style={[styles.dot, { backgroundColor: colors.textSecondary, opacity: 0.6 }]} />
                <View style={[styles.dot, { backgroundColor: colors.textSecondary, opacity: 0.3 }]} />
            </View>
        </View>
    );

    const renderSuggestions = () => (
        <View style={styles.suggestionsContainer}>
            <View style={styles.emptyState}>
                <View style={[styles.iconCircle, { backgroundColor: isDark ? '#064E3B' : '#ECFDF5' }]}>
                    <Sparkles size={40} color="#10B981" />
                </View>
                <Text style={[styles.emptyTitle, { color: isDark ? '#FFF' : '#1E293B' }]}>{t.helpTitle || "How can I help you?"}</Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>{t.suggestionsSubtitle || "Ask me about your farm or choose a trending topic."}</Text>
            </View>

            <View style={styles.trendingSection}>
                <View style={styles.trendingHeader}>
                    <TrendingUp size={18} color="#94A3B8" />
                    <Text style={[styles.trendingTitle, { color: "#94A3B8" }]}>{t.suggestionsTitle || "TRENDING QUESTIONS"}</Text>
                </View>
                
                <View style={{ maxHeight: 220 }}>
                    <ScrollView 
                        showsVerticalScrollIndicator={true}
                        nestedScrollEnabled={true}
                    >
                        {suggestions.map((q, idx) => (
                            <TouchableOpacity
                                key={q._id || idx}
                                style={[styles.suggestionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                                onPress={() => handleSend(q.question)}
                                activeOpacity={0.7}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Text style={[styles.suggestionText, { color: colors.text }]}>{q.question}</Text>
                                    <TrendingUp size={14} color="#10B981" style={{ opacity: 0.6 }} />
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>{t.title || "AI Assistant"}</Text>
                    <Text style={styles.headerSubtitle}>{t.status || "Online"}</Text>
                </View>
            </View>

            {messages.length === 0 ? (
                <View style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                        {renderSuggestions()}
                    </ScrollView>
                </View>
            ) : (
                <View style={{ flex: 1 }}>
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.content}
                        ListFooterComponent={loading ? <TypingIndicator /> : null}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    />
                </View>
            )}

            {isFarmer && (
                <TouchableOpacity 
                    style={[styles.fab, { backgroundColor: isDark ? '#10B981' : '#059669' }]}
                    onPress={() => setIsExpertModalOpen(true)}
                >
                    <HelpCircle size={22} color="#FFF" />
                    <Text style={{ color: '#FFF', fontWeight: 'bold', marginLeft: 6 }}>Ask Expert</Text>
                </TouchableOpacity>
            )}

            <Modal
                visible={isExpertModalOpen}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsExpertModalOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
                        <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Text style={[styles.modalTitle, { color: colors.text }]}>Ask an Agronomist</Text>
                                <TouchableOpacity onPress={() => setIsExpertModalOpen(false)} style={{ padding: 4, backgroundColor: colors.inputBg, borderRadius: 8 }}>
                                    <X size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>
                            <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>Need a human touch? Submit your question to our verified agriculture experts.</Text>
                            
                            <TextInput
                                style={[styles.modalTextArea, { backgroundColor: colors.inputBg, color: colors.text }]}
                                placeholder="Describe your farm issue..."
                                placeholderTextColor={colors.textSecondary}
                                value={expertQuery}
                                onChangeText={setExpertQuery}
                                multiline
                                textAlignVertical="top"
                            />

                            <TouchableOpacity 
                                style={[styles.submitBtn, (!expertQuery.trim() || submittingQuery) && { opacity: 0.7 }]}
                                onPress={submitExpertQuery}
                                disabled={!expertQuery.trim() || submittingQuery}
                            >
                                {submittingQuery ? (
                                    <ActivityIndicator size="small" color="#FFF" />
                                ) : (
                                    <Text style={styles.submitBtnText}>Submit Query</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.inputArea, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text }]}
                        placeholder={t.placeholder || "Ask about crops, weather..."}
                        value={input}
                        onChangeText={setInput}
                        placeholderTextColor={colors.textSecondary}
                        editable={!loading}
                    />
                    <TouchableOpacity onPress={() => handleSend()} style={[styles.sendButton, loading && { backgroundColor: colors.border }]} disabled={loading}>
                        {loading ? <ActivityIndicator color="#FFF" size="small" /> : <Send size={20} color="#FFF" />}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, gap: 12 },
    backButton: { padding: 8, borderRadius: 8 },
    headerTitle: { fontSize: 18, fontWeight: '900' },
    headerSubtitle: { fontSize: 12, color: '#059669', fontWeight: '800' },
    content: { padding: 16, paddingBottom: 24 },
    messageBubble: { maxWidth: '80%', padding: 16, borderRadius: 20, marginBottom: 4 },
    userBubble: { alignSelf: 'flex-end', backgroundColor: '#059669', borderBottomRightRadius: 4 },
    aiBubble: { alignSelf: 'flex-start', borderWidth: 1, borderBottomLeftRadius: 4 },
    errorBubble: { backgroundColor: '#450a0a', borderColor: '#EF4444' },
    messageText: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
    userText: { color: '#FFF' },
    aiText: { color: '#334155' },
    errorText: {
        color: '#EF4444',
    },
    downloadBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    downloadText: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    verifiedBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8, marginTop: 0 },
    verifiedText: { fontSize: 10, color: '#10B981', fontWeight: '800' },
    inputArea: { flexDirection: 'row', padding: 16, borderTopWidth: 1, gap: 12, alignItems: 'center' },
    input: { flex: 1, padding: 12, borderRadius: 24, paddingHorizontal: 20, fontSize: 16, fontWeight: '600' },
    sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#059669', justifyContent: 'center', alignItems: 'center' },
    suggestionsContainer: { flex: 1, padding: 20 },
    emptyState: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
    iconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    emptyTitle: { fontSize: 24, fontWeight: '900', marginBottom: 12, color: '#1E293B', letterSpacing: -0.5 },
    emptySubtitle: { fontSize: 16, fontWeight: '500', textAlign: 'center', maxWidth: '80%', lineHeight: 22 },
    trendingSection: { paddingHorizontal: 4 },
    trendingHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, paddingLeft: 4 },
    trendingTitle: { fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
    suggestionCard: { 
        padding: 20, 
        borderRadius: 20, 
        borderWidth: 1, 
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2
    },
    suggestionText: { fontSize: 14, fontWeight: '700', flex: 1 },
    arrowCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    dot: { width: 6, height: 6, borderRadius: 3 },
    fab: { 
        position: 'absolute', 
        bottom: 90, 
        right: 16, 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingHorizontal: 16, 
        paddingVertical: 12, 
        borderRadius: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5
    },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
    modalTitle: { fontSize: 18, fontWeight: '900' },
    modalTextArea: { height: 120, borderRadius: 12, padding: 16, fontSize: 15, marginBottom: 20 },
    submitBtn: { backgroundColor: '#10B981', padding: 16, borderRadius: 12, alignItems: 'center' },
    submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});

export default ChatScreen;
