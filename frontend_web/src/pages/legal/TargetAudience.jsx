import React, { useState, useEffect } from 'react';
import { Users, ShieldAlert, RefreshCw } from 'lucide-react';
import { getLegalContent } from '../../services/legalService';

const TargetAudience = () => {
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPolicy = async () => {
        try {
            setLoading(true);
            const data = await getLegalContent('target_audience');
            if (data.success) {
                setPolicy(data.data);
            }
        } catch (err) {
            setError('Failed to load target audience details.');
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
                <p className="text-slate-500 font-bold">Checking Demographic Data...</p>
            </div>
        );
    }

    if (error || !policy) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6 text-center">
                <p className="text-slate-600 font-bold mb-6">{error}</p>
                <button 
                    onClick={fetchPolicy}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold"
                >
                    <RefreshCw size={20} />
                    Retry Sync
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-16 pb-12">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 mb-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Users size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{policy.title}</h1>
                        <p className="text-slate-500 font-medium whitespace-pre-line">Version {policy.version} • Cloud Managed</p>
                    </div>
                </div>

                {policy.content?.introduction && (
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
                        <p className="text-slate-600 font-medium leading-relaxed text-center italic">
                            "{policy.content.introduction}"
                        </p>
                    </div>
                )}

                <div className="space-y-8">
                    {policy.content?.sections?.map((section, idx) => (
                        <div key={idx} className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-sm border border-slate-100 relative overflow-hidden">
                            <div className="relative z-10">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className={`w-12 h-12 ${idx % 2 === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'} rounded-2xl flex items-center justify-center shadow-inner`}>
                                        {idx % 2 === 0 ? <Users size={24} /> : <ShieldAlert size={24} />}
                                    </div>
                                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">{section.title}</h2>
                                </div>

                                <p className="text-slate-500 mb-8 font-medium italic border-l-4 border-emerald-500 pl-4 leading-relaxed">
                                    {section.body}
                                </p>

                                {section.roles && (
                                    <div className="flex flex-wrap gap-4 mt-8">
                                        {section.roles.map((role, ridx) => (
                                            <div key={ridx} className="flex-1 min-w-[140px] bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center hover:border-emerald-200 transition-colors">
                                                <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest">{role}</h4>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {section.list && (
                                    <div className="space-y-4 mt-8">
                                        {section.list.map((item, lidx) => (
                                            <div key={lidx} className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                                                <div className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 text-[10px] font-black">
                                                    {lidx + 1}
                                                </div>
                                                <p className="text-sm text-slate-600 font-bold leading-relaxed">{item}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {policy.content?.footer && (
                        <div className="p-8 bg-slate-900 rounded-[2rem] text-center shadow-2xl">
                            <p className="text-slate-400 text-xs font-medium italic">
                                {policy.content.footer.note}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TargetAudience;

