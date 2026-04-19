import React from 'react';
import { FileText, ScrollText, AlertCircle, CheckCircle2, Scale } from 'lucide-react';

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 mb-12 text-center relative overflow-hidden">
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-slate-100 text-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Scale size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Terms of Service</h1>
                        <p className="text-slate-500 font-medium tracking-wide border-y border-slate-100 py-2 inline-block">Effective Date: April 16, 2026</p>
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 md:p-14 shadow-sm border border-slate-100 space-y-16">
                    {/* Intro */}
                    <div className="prose prose-slate max-w-none">
                        <div className="flex items-center gap-3 mb-6">
                            <ScrollText className="text-emerald-600" />
                            <h2 className="text-2xl font-bold m-0">Acceptance of Terms</h2>
                        </div>
                        <p className="text-slate-600 leading-relaxed text-lg">
                            By using the KrishYantra platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. These terms apply to all visitors, users, and others who access the platform.
                        </p>
                    </div>

                    {/* AI Disclaimers */}
                    <div className="p-8 rounded-3xl bg-amber-50 border border-amber-100 relative group overflow-hidden">
                        <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
                             <AlertCircle size={120} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-amber-900 font-black text-xl mb-4 flex items-center gap-2">
                                <AlertCircle size={24} />
                                AI Engine & Accuracy Disclaimer
                            </h3>
                            <p className="text-amber-800 leading-relaxed font-medium">
                                KrishYantra provides AI-driven agricultural insights. While we strive for high accuracy, the results (including disease diagnosis and yield prediction) should be taken as recommendations. KrishYantra is not responsible for any crop losses or financial decisions made based on these ML-generated insights.
                            </p>
                        </div>
                    </div>

                    {/* Intellectual Property */}
                    <section>
                        <h2 className="text-2xl font-bold text-slate-800 mb-8 border-l-4 border-emerald-500 pl-4">Intellectual Property</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                <h4 className="font-bold text-slate-800 mb-3">Our Content</h4>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    All software, algorithms, designs, and AI models within the KrishYantra ML Framework are the exclusive property of KrishYantra.
                                </p>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                <h4 className="font-bold text-slate-800 mb-3">Your Content</h4>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    You retain ownership of the specific data you upload (soil logs, photos). You grant us a license to use this data to improve our models.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Prohibited Activities */}
                    <section>
                         <h2 className="text-2xl font-bold text-slate-800 mb-8">Prohibited Activities</h2>
                         <div className="space-y-4">
                            {[
                                "Attempting to reverse-engineer our ML models or platform infrastructure.",
                                "Using the platform for any illegal activities or unauthorized agricultural testing.",
                                "Circumventing API rate limits or security headers.",
                                "Misrepresenting plot ownership or crop health data."
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100">
                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 font-bold text-sm shadow-sm">
                                        {idx + 1}
                                    </div>
                                    <p className="text-slate-600 font-medium">{item}</p>
                                </div>
                            ))}
                         </div>
                    </section>

                    {/* Termination */}
                    <section className="bg-slate-50 rounded-3xl p-8 border border-slate-100 border-dashed">
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Termination</h2>
                        <p className="text-slate-600 leading-relaxed">
                            We reserve the right to terminate or suspend your access to KrishYantra immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
                        </p>
                    </section>

                    {/* Governing Law */}
                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-2 text-slate-400">
                             <CheckCircle2 size={18} />
                             <span className="text-sm font-bold uppercase tracking-widest">KrishYantra ML Framework</span>
                        </div>
                        <p className="text-slate-500 text-sm">
                            Questions? contact <span className="font-bold text-slate-800">krishyantra2408@gmail.com</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
