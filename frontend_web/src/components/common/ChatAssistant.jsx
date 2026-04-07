import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    MessageSquare, 
    X, 
    Send, 
    Bot, 
    User, 
    Minimize2, 
    Sparkles, 
    TrendingUp,
    CheckCircle 
} from 'lucide-react';
import axios from 'axios';
import useAuth from '../../features/auth/hooks/useAuth';

const ChatAssistant = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [suggestions, setSuggestions] = useState([]); // State for trending questions
    const scrollRef = useRef(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    // Reset chat when user or role changes
    useEffect(() => {
        setMessages([]);
        setSuggestions([]);
        setInput('');
        setIsOpen(false);
        setIsTyping(false);
    }, [user?._id, user?.role]);

    useEffect(() => {
        if (isOpen && suggestions.length === 0) {
            fetchSuggestions();
        }
    }, [isOpen]);

    const fetchSuggestions = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/chat/suggestions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setSuggestions(res.data.data);
        } catch (err) {
            console.error("Failed to load suggestions", err);
        }
    }, [API_URL]);

    const handleSend = useCallback(async (textToSend = input) => {
        const messageText = typeof textToSend === 'string' ? textToSend : input;
        if (!messageText.trim()) return;

        const userMsg = { id: Date.now(), text: messageText, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_URL}/chat`,
                { message: userMsg.text },
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );

            const botMsg = { id: Date.now() + 1, text: response.data.reply, sender: 'bot', source: response.data.source };
            setMessages(prev => [...prev, botMsg]);
        } catch (err) {
            let errorMsg = "Sorry, I'm having trouble connecting to the server.";
            if (err.response && err.response.data && err.response.data.error) {
                errorMsg = err.response.data.error;
            }
            setMessages(prev => [...prev, { id: Date.now(), text: errorMsg, sender: 'bot', error: true }]);
        } finally {
            setIsTyping(false);
        }
    }, [input, API_URL]);

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    // Only show for logged in users (must be AFTER all hooks)
    if (!user) return null;

    return (
        <>
            {/* Floating Toggle Button */}
            {!isOpen && (
                <motion.button
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white p-4 rounded-full shadow-2xl hover:bg-emerald-700 transition-colors flex items-center justify-center"
                >
                    <MessageSquare size={28} />
                </motion.button>
            )}

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.9 }}
                        className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-emerald-600 p-4 flex justify-between items-center text-white">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-full">
                                    <Bot size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">KrishYantra AI</h3>
                                    <span className="text-xs text-emerald-100 flex items-center gap-1">
                                        <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></span> Online
                                    </span>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                <Minimize2 size={18} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 bg-slate-50 p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200" ref={scrollRef}>

                            {/* Empty State / Suggestions */}
                            {messages.length === 0 && (
                                <div className="mt-8 px-2">
                                    <div className="text-center mb-6">
                                        <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600">
                                            <Sparkles size={32} />
                                        </div>
                                        <h4 className="font-bold text-slate-700">How can I help you?</h4>
                                        <p className="text-xs text-slate-500 mt-1">Ask me about your farm or choose a trending topic.</p>
                                    </div>

                                    {suggestions.length > 0 && (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                                <TrendingUp size={12} /> Trending Questions
                                            </div>
                                            {suggestions.map((q) => (
                                                <button
                                                    key={q._id}
                                                    onClick={() => handleSend(q.question)}
                                                    className="w-full text-left p-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-sm transition-all flex justify-between items-center group"
                                                >
                                                    {q.question}
                                                    <Send size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="space-y-4">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                                    >
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.sender === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                            {msg.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                                        </div>
                                        <div className="max-w-[85%]">
                                            <div className={`p-3 rounded-2xl text-sm ${msg.sender === 'user'
                                                ? 'bg-emerald-600 text-white rounded-tr-none'
                                                : 'bg-white text-slate-600 shadow-sm rounded-tl-none border border-slate-100'
                                                } ${msg.error ? 'text-red-500 bg-red-50 border-red-100' : ''}`}>
                                                {msg.text}
                                            </div>
                                            {msg.source === 'verified_cache' || msg.source === 'verified_db' ? (
                                                <div className="text-[10px] text-emerald-500 mt-1 flex items-center gap-1">
                                                    <CheckCircle size={10} /> Verified Answer
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                ))}
                                {isTyping && (
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                            <Bot size={14} />
                                        </div>
                                        <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 flex items-center gap-1">
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-slate-100">
                            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-full border border-slate-200 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Ask anything..."
                                    className="flex-1 bg-transparent border-none outline-none text-sm px-3 text-slate-700 placeholder:text-slate-400"
                                    autoFocus
                                />
                                <button
                                    onClick={() => handleSend()}
                                    disabled={!input.trim() || isTyping}
                                    className="p-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};



export default ChatAssistant;
