import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { CheckCircle, XCircle, Edit3, Loader2, MessageCircle, FileText, BarChart3, Search, Activity } from 'lucide-react';
import SkeletonLoader from '../../../components/common/SkeletonLoader';
import expertService from '../../agronomist/services/expertService';
import axios from 'axios';
import { useToast } from '../../../context/ToastContext';
import RegionalProductivityChart from '../components/charts/RegionalProductivityChart';
import AgriculturalTrendsChart from '../components/charts/AgriculturalTrendsChart';
import ModelPerformanceChart from '../components/charts/ModelPerformanceChart';

// --- SUB-COMPONENTS ---

const ReviewCard = ({ item, type, onAction, loadingId }) => {
    const [feedback, setFeedback] = useState('');
    const [correction, setCorrection] = useState('');
    const [isCorrecting, setIsCorrecting] = useState(false);

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex justify-between items-start mb-4">
                <div>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider mb-1 inline-block">
                        {type} Review
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                        From: <span className="font-semibold text-slate-700">{item.userId?.name || 'User'}</span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                </div>
                {loadingId === item._id && <Loader2 className="animate-spin text-emerald-600" />}
            </div>

            {/* Content Logic based on Type */}
            {type === 'soil' && (
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
                    <div><span className="font-semibold">N-P-K:</span> {item.nitrogen}-{item.phosphorus}-{item.potassium}</div>
                    <div><span className="font-semibold">pH:</span> {item.ph}</div>
                    <div><span className="font-semibold">Rainfall:</span> {item.rainfall}mm</div>
                    <div className="col-span-2 pt-2 border-t border-gray-200 mt-2">
                        <span className="block text-xs text-gray-500 uppercase font-bold">AI Suggests</span>
                        <span className="text-emerald-700 font-black text-lg">{item.cropRecommended}</span>
                    </div>
                </div>
            )}

            {type === 'yield' && (
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
                    <div><span className="font-semibold">Crop:</span> {item.crop}</div>
                    <div><span className="font-semibold">Area:</span> {item.area} Ha</div>
                    <div><span className="font-semibold">Season:</span> {item.season}</div>
                    <div className="col-span-2 pt-2 border-t border-gray-200 mt-2">
                        <span className="block text-xs text-gray-500 uppercase font-bold">Predicted Yield</span>
                        <span className="text-blue-700 font-black text-lg">{item.predictedYield} Tons</span>
                    </div>
                </div>
            )}

            {type === 'fertilizer' && (
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
                    <div><span className="font-semibold">Soil:</span> {item.soilType}</div>
                    <div><span className="font-semibold">Crop:</span> {item.cropType}</div>
                    <div><span className="font-semibold">N-P-K:</span> {item.nitrogen}-{item.phosphorus}-{item.potassium}</div>
                    <div className="col-span-2 pt-2 border-t border-gray-200 mt-2">
                        <span className="block text-xs text-gray-500 uppercase font-bold">Recommended</span>
                        <span className="text-yellow-700 font-black text-lg leading-tight">{item.fertilizerRecommended}</span>
                    </div>
                </div>
            )}

            {type === 'disease' && (
                <div className="mb-4 bg-gray-50 p-3 rounded-lg">
                    {item.imagePath ? (
                        <div className="relative mb-3 rounded-lg overflow-hidden h-40 group-hover:scale-[1.02] transition-transform">
                            <img src={`http://localhost:5000/${item.imagePath}`} alt="Leaf" className="w-full h-full object-cover" />
                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-1 text-xs text-center backdrop-blur-sm">
                                Confidence: {(item.confidence * 100).toFixed(1)}%
                            </div>
                        </div>
                    ) : <div className="h-40 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs mb-3">No Image</div>}

                    <div>
                        <span className="block text-xs text-gray-500 uppercase font-bold">Diagnosis</span>
                        <span className="text-red-600 font-black text-lg">{item.diseaseName}</span>
                    </div>
                </div>
            )}

            <div className="mb-4">
                <textarea
                    className="w-full p-3 border border-gray-200 bg-slate-50 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 resize-none"
                    placeholder="Expert Feedback..."
                    rows="2"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                />
            </div>

            {isCorrecting && (
                <div className="mb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <input
                        className="w-full p-3 border border-yellow-200 bg-yellow-50/50 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500 outline-none transition-all"
                        placeholder="Enter correct value..."
                        value={correction}
                        onChange={(e) => setCorrection(e.target.value)}
                        autoFocus
                    />
                </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-gray-100">
                {!isCorrecting ? (
                    <>
                        <button onClick={() => onAction(type, item._id, 'approved', feedback)} disabled={loadingId === item._id} className="flex-1 bg-slate-900 hover:bg-black text-white py-2 rounded-lg text-xs font-bold uppercase transition-transform active:scale-95 flex justify-center items-center gap-2">
                            <CheckCircle size={14} /> Validate
                        </button>
                        <button onClick={() => setIsCorrecting(true)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 py-2 rounded-lg text-xs font-bold uppercase transition-colors flex justify-center items-center gap-2">
                            <Edit3 size={14} /> Edit
                        </button>
                        <button onClick={() => onAction(type, item._id, 'rejected', feedback)} disabled={loadingId === item._id} className="px-3 border border-red-200 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors">
                            <XCircle size={16} />
                        </button>
                    </>
                ) : (
                    <>
                        <button onClick={() => onAction(type, item._id, 'corrected', feedback, correction)} disabled={!correction || loadingId === item._id} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg text-xs font-bold uppercase transition-transform active:scale-95">
                            Confirm Fix
                        </button>
                        <button onClick={() => setIsCorrecting(false)} className="px-3 text-slate-400 hover:text-slate-600 text-xs font-bold uppercase">
                            Cancel
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

const QueryCard = ({ query, onAnswer }) => {
    const [answer, setAnswer] = useState('');

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-4">
            <div className="flex justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Query from {query.farmerId?.name}</span>
                <span className="text-[10px] text-slate-400">{new Date(query.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-slate-800 font-medium mb-4 text-lg">"{query.question}"</p>

            <div className="flex gap-2">
                <input
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-emerald-500"
                    placeholder="Type your answer here..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                />
                <button
                    onClick={() => onAnswer(query._id, answer)}
                    disabled={!answer}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Reply
                </button>
            </div>
        </div>
    );
};

// --- MAIN PAGE ---

const AgronomistDashboard = () => {
    const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard' | 'queries' | 'reports'
    const [pendingData, setPendingData] = useState({ soil: [], yield: [], fertilizer: [], disease: [] });
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [activeTab, setActiveTab] = useState('soil'); // Sub-tab for Dashboard
    const { showToast } = useToast();

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await expertService.getPendingReviews();
            setPendingData(res);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchQueries = useCallback(async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/queries/pending', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setQueries(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeSection === 'dashboard') fetchDashboardData();
        if (activeSection === 'queries') fetchQueries();
    }, [activeSection, fetchDashboardData, fetchQueries]);

    const handleReviewAction = async (type, id, status, feedback, correction) => {
        setActionLoading(id);
        try {
            await expertService.submitReview({ type, id, status, feedback, correction });
            setPendingData(prev => ({ ...prev, [type]: prev[type].filter(item => item._id !== id) }));
            showToast('Review submitted successfully', 'success');
        } catch (error) {
            showToast('Action failed', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    const handleAnswerQuery = async (id, answer) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/queries/${id}/answer`, { answer }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setQueries(prev => prev.filter(q => q._id !== id));
            showToast('Reply sent successfully', 'success');
        } catch (err) {
            showToast('Failed to send reply', 'error');
        }
    };

    const mainTabs = [
        { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={20} /> },
        { id: 'analytics', label: 'Agricultural Analytics', icon: <Activity size={20} /> },
        { id: 'queries', label: 'Farmer Queries', icon: <Search size={20} /> },
        { id: 'reports', label: 'My Reports', icon: <FileText size={20} /> }
    ];

    const dashboardTabs = [
        { id: 'soil', label: 'Soil' },
        { id: 'yield', label: 'Yield' },
        { id: 'fertilizer', label: 'Fertilizer' },
        { id: 'disease', label: 'Disease' }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-20 font-sans">
            <Helmet>
                <title>Agronomist Portal | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto px-6 pt-24">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-800">Agronomist Workspace</h1>
                    <p className="text-slate-500">Manage crop reviews and farmer interactions.</p>
                </div>

                {/* Main Navigation Tabs */}
                <div className="flex gap-6 border-b border-slate-200 mb-8">
                    {mainTabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveSection(tab.id)}
                            className={`pb-4 px-2 flex items-center gap-2 font-bold text-sm transition-colors border-b-2 ${activeSection === tab.id
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Sections */}
                {activeSection === 'dashboard' && (
                    <>
                        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
                            {dashboardTabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === tab.id
                                        ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                                        : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
                                        }`}
                                >
                                    {tab.label} <span className="ml-1 opacity-60 text-xs">({pendingData[tab.id]?.length || 0})</span>
                                </button>
                            ))}
                        </div>

                        {loading ? (
                            <SkeletonLoader count={3} />
                        ) : (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {pendingData[activeTab]?.length > 0 ? (
                                    pendingData[activeTab].map(item => (
                                        <ReviewCard
                                            key={item._id}
                                            item={item}
                                            type={activeTab}
                                            onAction={handleReviewAction}
                                            loadingId={actionLoading}
                                        />
                                    ))
                                ) : (
                                    <div className="col-span-full py-20 text-center text-slate-400 bg-white rounded-2xl border-2 border-dashed border-slate-100">
                                        <CheckCircle size={48} className="mx-auto mb-3 text-emerald-100" />
                                        <p>No pending {activeTab} reviews.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}

                {activeSection === 'analytics' && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <h3 className="text-sm font-black mb-4 text-slate-500 uppercase tracking-widest">Regional Productivity (Tons/Ha)</h3>
                                <RegionalProductivityChart />
                            </div>
                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <h3 className="text-sm font-black mb-4 text-slate-500 uppercase tracking-widest">Large-Scale Production Trends</h3>
                                <AgriculturalTrendsChart />
                            </div>
                        </div>

                        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-white font-black text-xl">AI Model Integrity & Performance</h3>
                                    <p className="text-slate-400 text-xs">Technical metrics for agricultural prediction engines.</p>
                                </div>
                                <div className="bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                                    System Optimized
                                </div>
                            </div>
                            <div className="grid md:grid-cols-3 gap-8">
                                <div className="md:col-span-2">
                                    <ModelPerformanceChart />
                                </div>
                                <div className="flex flex-col justify-center space-y-4">
                                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                        <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Average Accuracy</div>
                                        <div className="text-2xl font-black text-emerald-400">94.2%</div>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                        <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Response Time</div>
                                        <div className="text-2xl font-black text-blue-400">85ms</div>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                        <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Data Coverage</div>
                                        <div className="text-2xl font-black text-violet-400">96.8%</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeSection === 'queries' && (
                    <div className="max-w-3xl">
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-6 flex gap-3 items-start">
                            <MessageCircle className="text-emerald-600 mt-1" size={20} />
                            <div>
                                <h3 className="font-bold text-emerald-900 text-sm">Farmer Q&A</h3>
                                <p className="text-emerald-700 text-xs">Answer questions from farmers to help them improve their crop yield.</p>
                            </div>
                        </div>

                        {loading ? (
                            <SkeletonLoader count={3} />
                        ) : queries.length > 0 ? (
                            queries.map(q => <QueryCard key={q._id} query={q} onAnswer={handleAnswerQuery} />)
                        ) : (
                            <div className="text-center py-20 bg-white rounded-xl border border-slate-100 text-slate-400">
                                <Search size={48} className="mx-auto mb-3 opacity-20" />
                                <p>No new queries found.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeSection === 'reports' && (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                        <FileText size={48} className="mx-auto mb-4 text-slate-200" />
                        <h3 className="text-lg font-bold text-slate-700 mb-2">My Activity Reports</h3>
                        <p className="text-slate-400 max-w-md mx-auto mb-6">
                            View a history of all the recommendations you have validated, corrected, or rejected over time.
                        </p>
                        <button className="bg-slate-900 text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-slate-800 transition-colors">
                            Download Report (CSV)
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgronomistDashboard;
