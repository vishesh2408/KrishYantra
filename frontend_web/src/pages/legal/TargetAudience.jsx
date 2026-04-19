import React from 'react';
import { Users, Baby, ShieldAlert, HeartHandshake, CheckCircle2 } from 'lucide-react';

const TargetAudience = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 mb-12 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Users size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Target Audience</h1>
                        <p className="text-slate-500 font-medium">Age Groups & Usage Policies</p>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Core Demographic */}
                    <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100">
                        <div className="flex flex-col md:flex-row gap-8 items-center">
                            <div className="flex-1 space-y-4">
                                <h2 className="text-2xl font-bold text-slate-800">Primary Users (18+)</h2>
                                <p className="text-slate-600 leading-relaxed">
                                    KrishYantra is primarily designed for adult users (18 years and older) who are professional farmers, agronomists, or agricultural researchers. Our platform provides advanced ML insights that require professional understanding of agricultural practices.
                                </p>
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {['Professional Farmers', 'Agronomists', 'Agri-Researchers'].map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="w-48 h-48 bg-slate-50 rounded-full flex items-center justify-center border-4 border-white shadow-inner">
                                <span className="text-5xl font-black text-slate-200">18+</span>
                            </div>
                        </div>
                    </div>

                    {/* Children's Privacy (COPPA) */}
                    <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
                            <Baby size={180} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
                                    <ShieldAlert size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800">Children's Privacy (COPPA)</h2>
                            </div>
                            <div className="space-y-4">
                                <p className="text-slate-600 leading-relaxed">
                                    KrishYantra does not knowingly collect or solicit personal information from children under the age of 13. Our services are not directed to children.
                                </p>
                                <div className="p-6 bg-red-50/50 rounded-2xl border border-red-100 border-dashed">
                                    <h4 className="font-bold text-red-800 mb-2">Notice to Parents</h4>
                                    <p className="text-sm text-red-700 leading-relaxed">
                                        If you believe that your child under 13 has provided us with personal information, please contact us at <span className="font-bold underline">krishyantra2408@gmail.com</span>. We will take steps to delete that information from our servers immediately.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Usage Restrictions */}
                    <div className="bg-slate-900 rounded-3xl p-8 md:p-10 text-white shadow-xl">
                        <div className="flex items-center gap-3 mb-8">
                             <HeartHandshake size={28} className="text-emerald-400" />
                             <h2 className="text-2xl font-bold">Usage Commitments</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                "Users must provide accurate identity information.",
                                "Platform tools are intended for agricultural optimization only.",
                                "Commercial redistribution of AI insights requires explicit licensing.",
                                "Automated scraping of the marketplace is strictly prohibited."
                            ].map((text, i) => (
                                <div key={i} className="flex gap-4 items-start bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                                    <CheckCircle2 className="text-emerald-400 flex-shrink-0 w-6 h-6" />
                                    <p className="text-sm text-slate-300 leading-relaxed">{text}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Regional Variations */}
                    <div className="text-center p-8 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                         <p className="text-slate-400 text-sm italic">
                             *Age requirements may vary by jurisdiction as per local laws (e.g., GDPR-K in Europe).
                         </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TargetAudience;
