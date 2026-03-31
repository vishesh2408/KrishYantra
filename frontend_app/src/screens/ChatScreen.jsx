import React, { useState, useCallback, useRef, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Send, Sparkles, TrendingUp, CheckCircle } from 'lucide-react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// API URL (Use 10.0.2.2 for emulator)
const API_URL = 'http://10.0.2.2:5000/api/chat';

const ChatScreen = ({ navigation }) => {
    const { user } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const flatListRef = useRef(null);

    // Reset chat when user or role changes
    useEffect(() => {
        setMessages([]);
        setSuggestions([]);
        setInput('');
        setLoading(false);
        fetchSuggestions();
    }, [user?._id, user?.role]);

    useEffect(() => {
        fetchSuggestions();
    }, []);

    const getAuthHeader = async () => {
        try {
            const userJson = await AsyncStorage.getItem('user');
            const user = userJson ? JSON.parse(userJson) : null;
            return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
        } catch (error) {
            return {};
        }
    };

    const fetchSuggestions = async () => {
        try {
            const headers = await getAuthHeader();
            const res = await axios.get(`${API_URL}/suggestions`, { headers });
            setSuggestions(res.data.data);
        } catch (err) {
            console.log("Suggestions fetch error", err);
        }
    };

    const handleSend = async (textToSend = input) => {
        if (!textToSend.trim() || loading) return;

        const userMsg = { id: Date.now().toString(), text: textToSend, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        const currentInput = textToSend;
        setInput('');
        setLoading(true);

        try {
            const headers = await getAuthHeader();
            const response = await axios.post(API_URL, { message: currentInput }, { headers });

            const aiMsg = {
                id: (Date.now() + 1).toString(),
                text: response.data.reply,
                sender: 'ai',
                source: response.data.source // verified_db or verified_cache
            };
            setMessages(prev => [...prev, aiMsg]);

        } catch (error) {
            console.error("Chat Error:", error);
            let errorText = "I'm having trouble connecting right now. Please try again.";

            if (error.response) {
                if (error.response.status === 429) {
                    errorText = error.response.data.error || "Daily chat limit reached. Please try again tomorrow.";
                } else if (error.response.data && error.response.data.error) {
                    errorText = error.response.data.error;
                }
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
            </View>

            {/* Verified Badge */}
            {(item.source === 'verified_cache' || item.source === 'verified_db') && (
                <View style={styles.verifiedBadge}>
                    <CheckCircle size={12} color="#10B981" />
                    <Text style={styles.verifiedText}>Verified Answer</Text>
                </View>
            )}

            {/* Error Suggestions */}
            {item.suggestions && item.suggestions.length > 0 && (
                <View style={{ marginTop: 8, paddingLeft: 8 }}>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.textSecondary, marginBottom: 6 }}>Suggested Verified Answers:</Text>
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

    const renderSuggestions = () => (
        <View style={styles.suggestionsContainer}>
            <View style={styles.emptyState}>
                <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
                    <Sparkles size={32} color={colors.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>How can I help you?</Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Ask about your farm or choose a topic.</Text>
            </View>

            {suggestions.length > 0 && (
                <View style={styles.trendingSection}>
                    <View style={styles.trendingHeader}>
                        <TrendingUp size={16} color={colors.textSecondary} />
                        <Text style={[styles.trendingTitle, { color: colors.textSecondary }]}>TRENDING QUESTIONS</Text>
                    </View>
                    {suggestions.map(q => (
                        <TouchableOpacity
                            key={q._id}
                            style={[styles.suggestionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={() => handleSend(q.question)}
                        >
                            <Text style={[styles.suggestionText, { color: colors.text }]}>{q.question}</Text>
                            <View style={[styles.arrowCircle, { backgroundColor: colors.primaryLight }]}>
                                <ChevronLeft size={16} color={colors.primary} style={{ transform: [{ rotate: '180deg' }] }} />
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>AI Assistant</Text>
                    <Text style={styles.headerSubtitle}>Online</Text>
                </View>
            </View>

            {messages.length === 0 ? (
                <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                    {renderSuggestions()}
                </ScrollView>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.content}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                />
            )}

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <View style={[styles.inputArea, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text }]}
                        placeholder="Ask about crops, weather..."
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
    errorText: { color: '#F87171' },
    verifiedBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8, marginTop: 0 },
    verifiedText: { fontSize: 10, color: '#10B981', fontWeight: '800' },
    inputArea: { flexDirection: 'row', padding: 16, borderTopWidth: 1, gap: 12, alignItems: 'center' },
    input: { flex: 1, padding: 12, borderRadius: 24, paddingHorizontal: 20, fontSize: 16, fontWeight: '600' },
    sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#059669', justifyContent: 'center', alignItems: 'center' },
    suggestionsContainer: { flex: 1, padding: 20 },
    emptyState: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
    iconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    emptyTitle: { fontSize: 22, fontWeight: '900', marginBottom: 8 },
    emptySubtitle: { fontSize: 14, fontWeight: '600' },
    trendingSection: { gap: 12 },
    trendingHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    trendingTitle: { fontSize: 12, fontWeight: '900', letterSpacing: 1 },
    suggestionCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 8 },
    suggestionText: { fontSize: 14, fontWeight: '700', flex: 1 },
    arrowCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }
});

export default ChatScreen;
