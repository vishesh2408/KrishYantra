import React, { useState, useEffect } from 'react';
import { Shield, Lock, Eye, Bell, Globe, UserCheck, RefreshCw, Leaf } from 'lucide-react';
import { getLegalContent } from '../../services/legalService';

const PrivacyPolicy = () => {
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPolicy = async () => {
        try {
            setLoading(true);
            const data = await getLegalContent('privacy_policy');
            if (data.success) {
                setPolicy(data.data);
            }
        } catch (err) {
            setError('Failed to load privacy policy. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPolicy();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold">Synchronizing with Cloud...</p>
            </div>
        );
    }

    if (error || !policy) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6 text-center">
                <p className="text-slate-600 font-bold mb-6">{error}</p>
                <button 
                    onClick={fetchPolicy}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-200"
                >
                    <RefreshCw size={20} />
                    Retry Sync
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 mb-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
                            <Leaf size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{policy.title}</h1>
                        <p className="text-slate-500 font-medium">Version {policy.version} • Managed by KrishYantra Hub</p>
                    </div>
                </div>

                {/* Content */}
                <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 space-y-8">
                    {policy.content?.sections?.map((section, idx) => (
                        <section key={idx}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 ${idx === 0 ? 'bg-blue-50 text-blue-600' : idx === 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'} rounded-xl flex items-center justify-center`}>
                                    {idx === 0 ? <Globe size={20} /> : idx === 1 ? <Lock size={20} /> : <Eye size={20} />}
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800">{section.title}</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap mb-6">
                                {section.body}
                            </p>

                            {section.subsections && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                                    {section.subsections.map((sub, sidx) => (
                                        <div key={sidx} className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                            <h3 className="font-bold text-slate-800 mb-2">{sub.title}</h3>
                                            <p className="text-sm text-slate-500 leading-6 whitespace-pre-wrap">{sub.content}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {section.list && (
                                <div className="space-y-4 mt-6">
                                    {section.list.map((item, lidx) => (
                                        <div key={lidx} className="flex items-start gap-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50">
                                            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                                                <UserCheck size={14} className="text-white" />
                                            </div>
                                            <p className="text-sm text-slate-700 font-medium">{item}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}
                    
                    <section className="pt-8 border-t border-slate-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                                <Shield size={20} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">Your Contact Support</h2>
                        </div>
                        <p className="text-slate-600 leading-relaxed mb-8">
                            If you have any questions regarding our policies, please contact krishyantra2408@gmail.com.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <a href="mailto:krishyantra2408@gmail.com" className="inline-block px-8 py-3 bg-slate-900 text-white rounded-2xl font-black hover:scale-105 transition-transform shadow-xl shadow-slate-200">
                                {policy.content?.footer?.officer || 'Contact Privacy Officer'}
                            </a>
                            <button className="px-8 py-3 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl font-black hover:bg-slate-50 transition-colors">
                                {policy.content?.footer?.settings || 'Manage Data Settings'}
                            </button>
                        </div>
                    </section>
                </div>

                <div className="mt-12 text-center text-slate-400 text-sm">
                    <p>© {new Date().getFullYear()} KrishYantra AI. All rights reserved.</p>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;

