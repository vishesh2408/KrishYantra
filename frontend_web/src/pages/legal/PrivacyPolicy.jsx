import React from 'react';
import { Shield, Lock, Eye, Bell, Globe, UserCheck } from 'lucide-react';

const PrivacyPolicy = () => {
    const lastUpdated = "April 16, 2026";

    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 mb-12 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Shield size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Privacy Policy</h1>
                        <p className="text-slate-500 font-medium">Last Updated: {lastUpdated}</p>
                    </div>
                </div>

                {/* Content */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 space-y-12">
                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                <Globe size={20} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">Introduction</h2>
                        </div>
                        <p className="text-slate-600 leading-relaxed mb-4">
                            Welcome to KrishYantra. Your privacy is critically important to us. This Privacy Policy describes how KrishYantra ("we", "us", or "our") collects, uses, and shares your personal and agricultural information when you use our web and mobile applications.
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                            By accessing or using our services, you agree to the collection and use of information in accordance with this policy. We are committed to protecting the data you entrust to us using industry-standard security measures.
                        </p>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                <Lock size={20} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">Data We Collect</h2>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                <h3 className="font-bold text-slate-800 mb-3">Personal Information</h3>
                                <ul className="text-sm text-slate-600 space-y-2">
                                    <li className="flex items-start gap-2">• Name and contact details</li>
                                    <li className="flex items-start gap-2">• Account credentials (email/phone)</li>
                                    <li className="flex items-start gap-2">• Profile information and preferences</li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                <h3 className="font-bold text-slate-800 mb-3">Agricultural Data</h3>
                                <ul className="text-sm text-slate-600 space-y-2">
                                    <li className="flex items-start gap-2">• Land/Plot dimensions and location</li>
                                    <li className="flex items-start gap-2">• Soil health and history records</li>
                                    <li className="flex items-start gap-2">• Crop types and yield data</li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                <h3 className="font-bold text-slate-800 mb-3">Media & Sensor Data</h3>
                                <ul className="text-sm text-slate-600 space-y-2">
                                    <li className="flex items-start gap-2">• Photos of crops for disease detection</li>
                                    <li className="flex items-start gap-2">• GPS coordinates for precision farming</li>
                                    <li className="flex items-start gap-2">• Device information and IP address</li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                <h3 className="font-bold text-slate-800 mb-4">Cookies & Analytics</h3>
                                <p className="text-sm text-slate-600">
                                    We use cookies to maintain your session and analyze app performance to improve user experience.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                                <Eye size={20} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">How We Use Your Data</h2>
                        </div>
                        <ul className="space-y-4 text-slate-600 leading-relaxed font-medium">
                            <li className="flex items-start gap-3">
                                <div className="mt-1 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[10px]">✓</span>
                                </div>
                                To provide personalized crop and fertilizer recommendations.
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[10px]">✓</span>
                                </div>
                                To train and improve our Machine Learning models for disease detection and yield prediction.
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[10px]">✓</span>
                                </div>
                                To facilitate communication between farmers and verified agronomists.
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[10px]">✓</span>
                                </div>
                                To process bug reports and ensure technical stability of the platform.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                                <UserCheck size={20} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">Data Sharing & Security</h2>
                        </div>
                        <p className="text-slate-600 leading-relaxed mb-6">
                            We do not sell your personal data to third parties. Data is only shared with service providers necessary for app functionality (e.g., cloud hosting) or with agronomists when you explicitly request a consultation.
                        </p>
                        <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-100 border-dashed">
                            <h4 className="font-bold text-emerald-800 mb-2">Security Standard</h4>
                            <p className="text-sm text-emerald-700">
                                Your data is encrypted in transit and at rest. We implement strict access controls and regular security audits to prevent unauthorized access.
                            </p>
                        </div>
                    </section>

                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
                                <Bell size={20} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">Your Rights</h2>
                        </div>
                        <p className="text-slate-600 leading-relaxed mb-6">
                            You have the right to access, correct, or delete your personal information at any time via the Settings page or by contacting our support team.
                        </p>
                        <div className="flex flex-col md:flex-row gap-4">
                            <a href="mailto:krishyantra2408@gmail.com" className="px-6 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-all text-center">
                                Contact Privacy Officer
                            </a>
                            <a href="/settings" className="px-6 py-3 bg-white text-slate-800 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-all text-center">
                                Manage Data Settings
                            </a>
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
