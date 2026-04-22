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
    CheckCircle,
    Download,
    HelpCircle 
} from 'lucide-react';
import axios from 'axios';
import useAuth from '../../features/auth/hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { usePdf } from '../../context/PdfContext';

const ChatAssistant = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const { downloadReport } = usePdf();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [suggestions, setSuggestions] = useState([]); // State for trending questions
    const [isExpertModalOpen, setIsExpertModalOpen] = useState(false);
    const [expertQuery, setExpertQuery] = useState('');
    const [submittingQuery, setSubmittingQuery] = useState(false);
    const scrollRef = useRef(null);

    const isFarmer = !user?.role || user?.role === 'farmer' || user?.role === 'user';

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

    const handleDownload = async (msg) => {
        // Find the user question that preceded this bot message
        const msgIndex = messages.findIndex(m => m.id === msg.id);
        const userQuestion = messages.slice(0, msgIndex).reverse().find(m => m.sender === 'user')?.text || "Agriculture Research Query";
        
        showToast("Generating PDF Report...", "info");
        await downloadReport({ question: userQuestion, answer: msg.text }, 'chat');
    };

    const submitExpertQuery = async () => {
        if (!expertQuery.trim()) return;
        setSubmittingQuery(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/queries`, { question: expertQuery }, {
                headers: { 'Authorization': `Bearer ${token}` }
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
                
                // Show toast for rate limit
                if (err.response.status === 429) {
                    showToast("Daily Chat Limit Reached. Limits refresh every 24 hours.", "warning");
                }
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
                                         <div className="space-y-3">
                                             <div className="flex items-center justify-between px-1">
                                                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                     <TrendingUp size={12} /> Trending Questions
                                                 </div>
                                                 {suggestions.length > 3 && (
                                                     <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-tighter">Scroll ↓</span>
                                                 )}
                                             </div>
                                             
                                             <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200">
                                                 {suggestions.map((q) => (
                                                     <button
                                                         key={q._id}
                                                         onClick={() => handleSend(q.question)}
                                                         className="w-full text-left p-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-sm transition-all flex justify-between items-center group"
                                                     >
                                                         <span className="font-semibold line-clamp-2">{q.question}</span>
                                                         <div className="p-1 bg-emerald-50 text-emerald-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                                             <Send size={12} />
                                                         </div>
                                                     </button>
                                                 ))}
                                             </div>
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
                                        <div className="max-w-[85%] relative group">
                                            <div className={`p-3 rounded-2xl text-sm ${msg.sender === 'user'
                                                ? 'bg-emerald-600 text-white rounded-tr-none'
                                                : 'bg-white text-slate-600 shadow-sm rounded-tl-none border border-slate-100'
                                                } ${msg.error ? 'text-red-500 bg-red-50 border-red-100' : ''}`}>
                                                {msg.text}
                                            </div>

                                            {msg.sender === 'bot' && !msg.error && (
                                                <button 
                                                    onClick={() => handleDownload(msg)}
                                                    className="absolute -right-10 top-1/2 -translate-y-1/2 p-2 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-emerald-600 hover:shadow-lg transition-all opacity-0 group-hover:opacity-100 hidden md:flex"
                                                    title="Download as PDF"
                                                >
                                                    <Download size={14} />
                                                </button>
                                            )}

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

                        {/* Ask Expert FAB */}
                        {isFarmer && (
                            <button
                                onClick={() => setIsExpertModalOpen(true)}
                                className="absolute bottom-20 right-4 bg-emerald-600 text-white p-3.5 rounded-full shadow-lg hover:bg-emerald-700 transition-colors flex items-center justify-center group z-40"
                                title="Ask an Expert"
                            >
                                <HelpCircle size={20} />
                                <span className="max-w-0 overflow-hidden group-hover:max-w-xs whitespace-nowrap transition-all duration-300 text-sm font-bold group-hover:ml-2 group-hover:mr-1 opacity-0 group-hover:opacity-100">Ask Expert</span>
                            </button>
                        )}

                        {/* Ask Expert Modal Overlay */}
                        <AnimatePresence>
                            {isExpertModalOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="absolute inset-0 z-50 bg-white bg-opacity-95 rounded-3xl flex flex-col p-6 backdrop-blur-md"
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-slate-800 text-lg">Ask an Agronomist</h3>
                                        <button onClick={() => setIsExpertModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
                                            <X size={20} />
                                        </button>
                                    </div>
                                    <p className="text-sm text-slate-500 mb-4">Need a human touch? Submit your exact issue to our verified agriculture experts.</p>
                                    
                                    <textarea
                                        value={expertQuery}
                                        onChange={(e) => setExpertQuery(e.target.value)}
                                        placeholder="Describe your farm issue..."
                                        className="w-full flex-1 border border-slate-200 rounded-xl p-4 bg-slate-50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none resize-none text-sm text-slate-700 mb-4 shadow-inner"
                                    />
                                    
                                    <button
                                        onClick={submitExpertQuery}
                                        disabled={!expertQuery.trim() || submittingQuery}
                                        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors flex justify-center items-center h-12 shadow-md shadow-emerald-200"
                                    >
                                        {submittingQuery ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : "Submit Query"}
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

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
