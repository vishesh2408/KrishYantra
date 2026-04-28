import React, { useState, useEffect } from 'react';
import { Database, Cpu, HardDrive, RefreshCw, Share2, Shield, Leaf } from 'lucide-react';
import { getLegalContent } from '../../services/legalService';
import { useTheme } from '../../context/ThemeContext';

const DataSafety = () => {
    const { isDark } = useTheme();
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPolicy = async () => {
        try {
            setLoading(true);
            const data = await getLegalContent('data_safety');
            if (data.success) {
                setPolicy(data.data);
            }
        } catch (err) {
            setError('Failed to load safety data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPolicy();
    }, []);

    if (loading) {
        return (
            <div className={`min-h-screen flex flex-col items-center justify-center ${isDark ? 'bg-[#0f172a]' : 'bg-slate-50'}`}>
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className={`font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Fetching Safety Metrics...</p>
            </div>
        );
    }

    if (error || !policy) {
        return (
            <div className={`min-h-screen flex flex-col items-center justify-center px-6 text-center ${isDark ? 'bg-[#0f172a]' : 'bg-slate-50'}`}>
                <p className={`font-bold mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{error}</p>
                <button 
                    onClick={fetchPolicy}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold transition-all hover:bg-emerald-700 active:scale-95 shadow-lg shadow-emerald-200"
                >
                    <RefreshCw size={20} />
                    Retry Sync
                </button>
            </div>
        );
    }

    const collectSection = policy.content?.sections?.find(s => s.title.includes('collect'));
    const usageSection = policy.content?.sections?.find(s => s.title.includes('used'));
    const shareSection = policy.content?.sections?.find(s => s.title.includes('shared'));
    const controlSection = policy.content?.sections?.find(s => s.title.includes('control'));
    const complianceSection = policy.content?.sections?.find(s => s.title.includes('Compliance'));

    return (
        <div className={`min-h-screen pt-24 pb-12 font-sans selection:bg-emerald-500/30 ${isDark ? 'bg-[#0f172a]' : 'bg-slate-50'}`}>
            <div className="max-w-5xl mx-auto px-6 lg:px-8">
                {/* Hero Header */}
                <div className={`${isDark ? 'bg-[#1e293b]/50 border-slate-800 shadow-2xl' : 'bg-white border-slate-100 shadow-sm'} border rounded-[2.5rem] p-6 md:p-10 mb-8 text-center relative overflow-hidden group`}>
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
                    <div className="relative z-10">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-xl transition-transform group-hover:scale-110 ${isDark ? 'bg-white' : 'bg-emerald-600'}`}>
                            <Leaf size={32} className={`${isDark ? 'text-[#0f172a]' : 'text-white'}`} />
                        </div>
                        <h1 className={`text-5xl font-black mb-6 tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{policy.title}</h1>
                        <p className={`max-w-2xl mx-auto text-lg leading-relaxed font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {policy.content?.introduction}
                        </p>
                    </div>
                </div>

                <div className="grid gap-6">
                    {/* What data we collect */}
                    {collectSection && (
                        <div className={`border rounded-[2.5rem] p-6 md:p-10 relative overflow-hidden group transition-all ${isDark ? 'bg-[#1e293b]/50 border-slate-800 hover:border-emerald-500/30' : 'bg-white border-slate-100 shadow-sm hover:border-emerald-500/20'}`}>
                            <div className="absolute top-10 right-10 opacity-[0.03] pointer-events-none">
                                <Database size={200} className={`${isDark ? 'text-white' : 'text-slate-900'}`} />
                            </div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-5 mb-12">
                                    <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center border border-emerald-500/20 shadow-inner">
                                        <HardDrive size={28} />
                                    </div>
                                    <h2 className={`text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{collectSection.title}</h2>
                                </div>

                                <div className="space-y-10">
                                    {collectSection.subsections?.map((sub, sidx) => (
                                        <div key={sidx} className="flex gap-6 group/item">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2.5 shrink-0 transition-transform group-hover/item:scale-150" />
                                            <div>
                                                <h4 className={`font-black text-lg uppercase tracking-wider mb-2 ${isDark ? 'text-white' : 'text-slate-700'}`}>{sub.title}</h4>
                                                <p className={`leading-relaxed font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{sub.content}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* How data is used & Is data shared? */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {usageSection && (
                            <div className={`border rounded-[2.5rem] p-6 md:p-8 transition-all ${isDark ? 'bg-[#1e293b]/50 border-slate-800 hover:border-amber-500/30' : 'bg-white border-slate-100 shadow-sm hover:border-amber-500/20'}`}>
                                <div className="flex items-center gap-5 mb-10">
                                    <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-500/20">
                                        <Cpu size={24} />
                                    </div>
                                    <h2 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{usageSection.title}</h2>
                                </div>
                                <div className="space-y-4">
                                    {usageSection.list?.map((item, lidx) => (
                                        <div key={lidx} className="flex items-center gap-4 group/li">
                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                            <p className={`font-bold text-lg ${isDark ? 'text-[#cbd5e1]' : 'text-slate-600'}`}>{item}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {shareSection && (
                            <div className={`border rounded-[2.5rem] p-6 md:p-8 transition-all flex flex-col ${isDark ? 'bg-[#1e293b]/50 border-slate-800 hover:border-purple-500/30' : 'bg-white border-slate-100 shadow-sm hover:border-purple-500/20'}`}>
                                <div className="flex items-center gap-5 mb-8">
                                    <div className="w-12 h-12 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center border border-purple-500/20">
                                        <Share2 size={24} />
                                    </div>
                                    <h2 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{shareSection.title}</h2>
                                </div>
                                <p className={`font-medium leading-relaxed mb-8 flex-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {shareSection.body}
                                </p>
                                {shareSection.commitment && (
                                    <div className={`rounded-2xl p-6 border ${isDark ? 'bg-[#0f172a]/80 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                                        <h5 className={`text-[10px] font-black uppercase tracking-[3px] mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Our Commitment:</h5>
                                        <p className={`text-sm font-semibold leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                            {shareSection.commitment.join(' ')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* You are in control. */}
                    {controlSection && (
                        <div className={`rounded-[2.5rem] p-6 md:p-10 shadow-2xl relative overflow-hidden group ${isDark ? 'bg-emerald-600 text-white shadow-emerald-900/40' : 'bg-emerald-500 text-white shadow-emerald-200'}`}>
                            <div className="absolute top-0 right-0 w-full h-full bg-white opacity-[0.02] pointer-events-none transform -skew-x-12 translate-x-1/2" />
                            <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
                                <div className="flex-1 space-y-8">
                                    <h2 className="text-5xl font-black tracking-tighter">{controlSection.title}</h2>
                                    <p className="font-medium leading-relaxed max-w-xl text-emerald-50 text-xl">
                                        {controlSection.body}
                                    </p>
                                    <div className="flex flex-wrap gap-3">
                                        {complianceSection?.standards?.map((std, stidx) => (
                                            <div key={stidx} className={`px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-colors ${isDark ? 'bg-slate-900 border border-slate-800 text-white hover:bg-black' : 'bg-white text-emerald-600 border border-emerald-100 hover:bg-emerald-50'}`}>
                                                {std}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className={`w-40 h-40 rounded-[2.5rem] flex items-center justify-center shadow-2xl transition-transform group-hover:rotate-6 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
                                    <Leaf size={80} className={`${isDark ? 'text-white' : 'text-emerald-600'}`} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-12 text-center space-y-4">
                    <div className={`w-12 h-0.5 mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
                    <p className={`text-sm font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        {policy.content?.footer?.contact}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DataSafety;
