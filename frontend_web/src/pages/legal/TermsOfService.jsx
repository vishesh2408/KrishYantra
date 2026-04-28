import React, { useState, useEffect } from 'react';
import { ScrollText, RefreshCw, Leaf } from 'lucide-react';
import { getLegalContent } from '../../services/legalService';

const TermsOfService = () => {
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPolicy = async () => {
        try {
            setLoading(true);
            const data = await getLegalContent('terms_of_service');
            if (data.success) {
                setPolicy(data.data);
            }
        } catch (err) {
            setError('Failed to load terms of service.');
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
                <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold">Retrieving Legal Framework...</p>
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
        <div className="min-h-screen bg-slate-50 pt-24 pb-12">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-100 mb-8 text-center relative overflow-hidden">
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
                            <Leaf size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{policy.title}</h1>
                        <p className="text-slate-500 font-medium tracking-wide">Version {policy.version} • Cloud Synchronized</p>
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-sm border border-slate-100 space-y-10">
                    {policy.content?.sections?.map((section, idx) => (
                        <section key={idx}>
                            <div className="flex items-center gap-3 mb-6">
                                <ScrollText className="text-slate-600" />
                                <h2 className="text-2xl font-bold m-0 text-slate-800">{section.title}</h2>
                            </div>
                            <p className="text-slate-600 leading-relaxed text-lg mb-8">
                                {section.body}
                            </p>

                            {section.subsections && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {section.subsections.map((sub, sidx) => (
                                        <div key={sidx} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col gap-2">
                                            <h3 className="font-bold text-slate-800">{sub.title}</h3>
                                            <p className="text-sm text-slate-500 leading-relaxed">{sub.content}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {section.numberedList && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {section.numberedList.map((item, lidx) => (
                                        <div key={lidx} className="flex gap-4 p-6 bg-white border border-slate-100 rounded-2xl hover:border-slate-300 transition-colors">
                                            <span className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center font-black shrink-0">{lidx + 1}</span>
                                            <p className="text-sm text-slate-600 font-medium leading-6">{item}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}

                    {policy.content?.footer && (
                        <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                                    <Leaf size={16} className="text-white" />
                                </div>
                                <span className="font-black text-slate-900 uppercase tracking-tighter">{policy.content.footer.text}</span>
                            </div>
                            <p className="text-slate-500 text-sm font-medium">
                                {policy.content.footer.contact}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;

