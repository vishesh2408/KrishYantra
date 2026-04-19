import React from 'react';
import { Database, Share2, Eye, ShieldCheck, HardDrive, Cpu } from 'lucide-react';

const DataSafety = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 mb-12 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 -translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Database size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Data Safety</h1>
                        <p className="text-slate-500 font-medium whitespace-pre-line text-balance mx-auto max-w-lg">
                            Learn about how KrishYantra collects, uses, and protects your agricultural information to provide precision farming insights.
                        </p>
                    </div>
                </div>

                <div className="grid gap-8">
                    {/* Section 1: Data Collection */}
                    <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100 overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-10 opacity-5">
                             <Database size={120} className="text-slate-900" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                                    <HardDrive size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800">What data we collect</h2>
                            </div>
                            
                            <div className="space-y-4">
                                {[
                                    { title: "Personal Info", desc: "Name, email address, and phone number for account management." },
                                    { title: "Location", desc: "Precise GPS coordinates of your plots for soil analysis and weather forecasting." },
                                    { title: "App Activity", desc: "Interaction logs and crash reports to improve platform stability." },
                                    { title: "Photos & Videos", desc: "Crop images uploaded for disease detection via our CNN models." }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2.5" />
                                        <div>
                                            <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">{item.title}</h4>
                                            <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Data Usage */}
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                                    <Cpu size={20} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800">How data is used</h2>
                            </div>
                            <ul className="space-y-3">
                                <li className="text-sm text-slate-500 flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-amber-400" />
                                    AI Model Training
                                </li>
                                <li className="text-sm text-slate-500 flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-amber-400" />
                                    Disease Diagnostics
                                </li>
                                <li className="text-sm text-slate-500 flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-amber-400" />
                                    Yield Optimization
                                </li>
                                <li className="text-sm text-slate-500 flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-amber-400" />
                                    Personalized Alerts
                                </li>
                            </ul>
                        </div>

                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                                    <Share2 size={20} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800">Is data shared?</h2>
                            </div>
                            <p className="text-sm text-slate-500 leading-relaxed mb-4">
                                We prioritize your privacy. No data is shared with third-party advertisers. 
                            </p>
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Our Commitment:</span>
                                <p className="text-xs text-slate-500">
                                    No selling of personal data. No third-party advertisements. No financial information collection.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: User Control */}
                    <div className="bg-emerald-600 rounded-3xl p-8 md:p-10 text-white shadow-xl shadow-emerald-200">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                            <div className="space-y-4 text-center md:text-left">
                                <h2 className="text-3xl font-black tracking-tight">You are in control.</h2>
                                <p className="text-emerald-50 opacity-90 leading-relaxed max-w-md">
                                    Export your data, request deletion, or manage what you share directly from your account settings.
                                </p>
                                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                    <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold border border-white/20">
                                        Data Encryption
                                    </div>
                                    <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold border border-white/20">
                                        ISO 27001 Ready
                                    </div>
                                    <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold border border-white/20">
                                        GDPR Compliant
                                    </div>
                                </div>
                            </div>
                            <div className="w-32 h-32 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-sm animate-pulse">
                                <ShieldCheck size={64} className="text-white" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-16 bg-white rounded-2xl p-6 border border-slate-100 text-center">
                    <p className="text-slate-500 text-sm">
                        Questions about data safety? Reach out to <span className="font-bold text-emerald-600 underline cursor-pointer">krishyantra2408@gmail.com</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DataSafety;
