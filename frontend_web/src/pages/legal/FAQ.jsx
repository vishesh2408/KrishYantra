import React, { useState, useEffect } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, RefreshCw, MessageCircle, Mail } from 'lucide-react';
import { getLegalContent } from '../../services/legalService';
import { useLanguage } from '../../context/LanguageContext';

const FAQItem = ({ question, answer, icon: iconName, color }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="mb-4 bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-4 p-5 text-left focus:outline-none"
            >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}15`, color: color }}>
                    <HelpCircle size={20} />
                </div>
                <span className="flex-1 font-bold text-slate-800 leading-snug">{question}</span>
                {isOpen ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
            </button>
            {isOpen && (
                <div className="px-5 pb-6 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="h-px bg-slate-50 mb-4 ml-14" />
                    <p className="ml-14 text-slate-600 leading-relaxed text-sm font-medium">
                        {answer}
                    </p>
                </div>
            )}
        </div>
    );
};

const FAQ = () => {
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { language } = useLanguage();

    const fetchFAQ = async () => {
        try {
            setLoading(true);
            const data = await getLegalContent('faq');
            if (data.success) {
                setContent(data.data);
            }
        } catch (err) {
            setError('Failed to load FAQs. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFAQ();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 pt-20">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold">Assembling Help Resources...</p>
            </div>
        );
    }

    if (error || !content) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6 pt-20 text-center">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                    <RefreshCw size={32} />
                </div>
                <p className="text-slate-600 font-bold mb-6">{error}</p>
                <button 
                    onClick={fetchFAQ}
                    className="flex items-center gap-2 px-8 py-3 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-200 hover:scale-105 transition-transform"
                >
                    <RefreshCw size={20} />
                    Retry Load
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-28 pb-20 px-4 md:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-16">
                    <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-8">
                        <HelpCircle size={40} className="text-emerald-600" />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
                        {language === 'hi' ? 'सामान्य प्रश्न' : content.title}
                    </h1>
                    <p className="text-slate-500 font-bold text-lg">
                        {language === 'hi' ? 'हम आपकी कैसे मदद कर सकते हैं?' : 'Need some help? Find answers below.'}
                    </p>
                </div>

                <div className="space-y-4">
                    {content.content?.faqs?.map((faq, index) => (
                        <FAQItem key={index} {...faq} />
                    ))}
                </div>

                <div className="mt-12 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <MessageCircle size={24} />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-2">Still have questions?</h3>
                        <p className="text-slate-500 text-sm font-medium mb-8 max-w-sm mx-auto leading-relaxed">
                            If you couldn't find the answer to your question, our support team is ready to assist you.
                        </p>
                        <a 
                            href="mailto:krishyantra2408@gmail.com"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl shadow-slate-200 hover:scale-105 active:scale-95 transition-all"
                        >
                            <Mail size={18} />
                            Email Our Experts
                        </a>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                        KrishYantra Help Center • v{content.version}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default FAQ;
