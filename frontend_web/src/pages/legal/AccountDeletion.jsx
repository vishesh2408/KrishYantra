import React, { useState } from 'react';
import { Trash2, AlertTriangle, ShieldCheck, ArrowLeft, Mail, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

const AccountDeletion = () => {
    const [confirmed, setConfirmed] = useState(false);
    const [email, setEmail] = useState('');
    const [reason, setReason] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (confirmed && email) {
            try {
                setLoading(true);
                setError(null);
                const response = await fetch('/api/legal/delete-request', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ email, reason })
                });
                const data = await response.json();
                if (data.success) {
                    setSubmitted(true);
                } else {
                    setError(data.message || 'Failed to submit request.');
                }
            } catch (err) {
                setError('Connection error. Please try again.');
            } finally {
                setLoading(false);
            }
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-50 pt-32 pb-20 px-6">
                <div className="max-w-md mx-auto bg-white rounded-3xl p-8 shadow-sm border border-slate-100 text-center">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-4">Request Received</h2>
                    <p className="text-slate-500 leading-relaxed mb-8">
                        Your account deletion request for <strong>{email}</strong> has been submitted. Our team will process it within 7 business days. You will receive a confirmation email once complete.
                    </p>
                    <Link to="/" className="inline-block px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all">
                        Return Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-32 pb-20 px-6">
            <div className="max-w-2xl mx-auto">
                <Link to="/settings" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-600 font-bold mb-8 transition-colors group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Settings
                </Link>

                <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-slate-100">
                    <div className="bg-red-500 p-8 text-white relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Trash2 size={120} />
                        </div>
                        <h1 className="text-3xl font-black mb-2 relative z-10">Delete Account & Data</h1>
                        <p className="opacity-90 font-medium relative z-10">Permanent removal of your KrishYantra profile</p>
                    </div>

                    <div className="p-8 md:p-12 space-y-8">
                        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex gap-4">
                            <div className="shrink-0 w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                                <AlertTriangle size={24} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-amber-900">What happens when you delete?</h3>
                                <ul className="text-sm text-amber-800 space-y-1 opacity-80">
                                    <li>• Your profile and personal details will be permanently removed.</li>
                                    <li>• All plot records, soil data, and history will be wiped.</li>
                                    <li>• You will lose access to all premium AI analysis features.</li>
                                    <li>• This action cannot be undone.</li>
                                </ul>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Confirm Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="email"
                                        required
                                        placeholder="Enter your account email"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-red-500 transition-all text-slate-700 font-medium"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Reason (Optional)</label>
                                <textarea
                                    placeholder="Why are you leaving us?"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-red-500 transition-all text-slate-700 font-medium h-32 resize-none"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                />
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-bold animate-pulse">
                                    {error}
                                </div>
                            )}

                            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => setConfirmed(!confirmed)}>
                                <div className={`shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${confirmed ? 'bg-red-500 border-red-500' : 'bg-white border-slate-200'}`}>
                                    {confirmed && <ShieldCheck size={14} className="text-white" />}
                                </div>
                                <p className="text-sm text-slate-600 font-medium leading-relaxed">
                                    I understand that my account and all associated data will be <span className="text-red-600 font-bold">permanently deleted</span> and cannot be recovered.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={!confirmed || !email || loading}
                                className={`w-full py-4 rounded-2xl font-black text-lg transition-all shadow-lg flex items-center justify-center gap-3 ${confirmed && email ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-100' : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}`}
                            >
                                {loading && <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                                {loading ? 'SUBMITTING REQUEST...' : 'REQUEST DATA DELETION'}
                            </button>
                        </form>

                        <div className="pt-8 border-t border-slate-100 flex items-center gap-3 text-slate-400">
                            <Info size={18} />
                            <p className="text-xs font-medium">
                                As per Play Store policies, we process deletion requests promptly following identity verification.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountDeletion;
