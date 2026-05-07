import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { CheckCircle, Edit3, Loader2, MessageCircle, FileText, BarChart3, Search, Activity, TrendingUp, Plus, Trash2, Save, X, Bug, FlaskConical, Leaf } from 'lucide-react';
import SkeletonLoader from '../../../components/common/SkeletonLoader';
import expertService from '../../agronomist/services/expertService';
import verifiedQueryService from '../../../services/verifiedQueryService';
import axios from 'axios';
import { useToast } from '../../../context/ToastContext';
import RegionalProductivityChart from '../components/charts/RegionalProductivityChart';
import AgriculturalTrendsChart from '../components/charts/AgriculturalTrendsChart';
import ModelPerformanceChart from '../components/charts/ModelPerformanceChart';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// --- SUB-COMPONENTS ---

const ReviewCard = ({ item, type, onAction, loadingId }) => {
    const [feedback, setFeedback] = useState(item.agronomistFeedback || '');
    const [correction, setCorrection] = useState('');
    const [isCorrecting, setIsCorrecting] = useState(false);
    
    const currentStatus = item.reviewStatus || item.validationStatus;

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex justify-between items-start mb-4">
                <div>
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider mb-1 inline-block">
                        {type === 'soil' ? 'Crop' : type} Review
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                        From: <span className="font-semibold text-slate-700">{item.userId?.name || 'User'}</span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                        Predicted: {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {item.reviewedAt && (
                        <p className="text-[10px] text-emerald-600 font-semibold">
                            Validated: {new Date(item.reviewedAt).toLocaleDateString()} at {new Date(item.reviewedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    )}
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
                            <img src={`${API_URL.replace('/api', '')}/${item.imagePath}`} alt="Leaf" className="w-full h-full object-cover" />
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
                {(currentStatus === 'approved' || currentStatus === 'corrected') && !isCorrecting ? (
                    (item.agronomistFeedback || feedback) ? (
                        <div className="w-full p-3 border border-emerald-100 bg-emerald-50 rounded-lg text-sm text-emerald-800 break-words whitespace-pre-wrap max-h-32 overflow-y-auto">
                            <span className="font-semibold block mb-1">Your Feedback:</span>
                            {item.agronomistFeedback || feedback}
                        </div>
                    ) : (
                        <div className="w-full p-3 border border-gray-100 bg-gray-50 rounded-lg text-sm text-gray-400 italic">
                            Validated without feedback.
                        </div>
                    )
                ) : (
                    <textarea
                        className="w-full p-3 border border-gray-200 bg-slate-50 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 resize-none"
                        placeholder="Expert Feedback..."
                        rows="2"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                    />
                )}
            </div>



            <div className="flex gap-2 pt-2 border-t border-gray-100">
                {!isCorrecting ? (
                    <>
                        {currentStatus === 'approved' || currentStatus === 'corrected' ? (
                            <div className="flex-1 flex justify-center items-center bg-emerald-50 border border-emerald-200 rounded-lg py-2">
                                <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase">
                                    <CheckCircle size={14} />
                                    <span>Validated</span>
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={() => onAction(type, item._id, 'approved', feedback)} 
                                disabled={loadingId === item._id} 
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold uppercase transition-transform active:scale-95 flex justify-center items-center gap-2"
                            >
                                <CheckCircle size={14} /> Validate
                            </button>
                        )}
                        <button onClick={() => setIsCorrecting(true)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 py-2 rounded-lg text-xs font-bold uppercase transition-colors flex justify-center items-center gap-2">
                            <Edit3 size={14} /> {currentStatus === 'corrected' ? 'Edit Again' : 'Edit'}
                        </button>
                    </>
                ) : (
                    <>
                        <button 
                            onClick={async () => {
                                await onAction(type, item._id, 'corrected', feedback, null);
                                setIsCorrecting(false);
                            }} 
                            disabled={loadingId === item._id} 
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold uppercase transition-transform active:scale-95 flex justify-center items-center gap-2"
                        >
                            {loadingId === item._id ? 'Submitting...' : 'Confirm Fix'}
                        </button>
                        <button onClick={() => setIsCorrecting(false)} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 py-2 rounded-lg text-xs font-bold uppercase transition-colors flex justify-center items-center gap-2">
                            Cancel
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

const QueryCard = ({ query, onAnswer, onDelete, queryTab }) => {
    const [answer, setAnswer] = useState(query.answer || '');
    const [isEditing, setIsEditing] = useState(false);
    const isAnswered = queryTab === 'answered';

    const handleSubmit = () => {
        onAnswer(query._id, answer, isAnswered);
        setIsEditing(false);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-4 transition-all">
            <div className="flex justify-between mb-2">
                <span className={`text-xs font-bold uppercase tracking-wider ${isAnswered ? 'text-emerald-600' : 'text-slate-500'}`}>
                    {isAnswered ? 'Answered Query from' : 'Query from'} {query.farmerId?.name}
                </span>
                <span className="text-[10px] text-slate-400">{new Date(query.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-slate-800 font-medium mb-4 text-lg">"{query.question}"</p>

            {isAnswered && !isEditing && (
                <div className="bg-emerald-50/50 p-4 border border-emerald-100 rounded-lg mb-4">
                    <div className="flex items-center gap-2 mb-2">
                        <CheckCircle size={14} className="text-emerald-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Your Reply</span>
                    </div>
                    <p className="text-sm font-semibold text-emerald-900 leading-relaxed">{query.answer}</p>
                </div>
            )}

            {(!isAnswered || isEditing) ? (
                <div className="flex gap-2">
                    <input
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-emerald-500"
                        placeholder="Type your answer here..."
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                    />
                    <button
                        onClick={handleSubmit}
                        disabled={!answer}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                    >
                        {isEditing ? 'Save Edit' : 'Reply'}
                    </button>
                    {isEditing && (
                        <button
                            onClick={() => { setIsEditing(false); setAnswer(query.answer || ''); }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            ) : (
                <div className="flex gap-2 justify-end">
                    <button
                        onClick={() => setIsEditing(true)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                    >
                        <Edit3 size={14} /> Edit Reply
                    </button>
                    <button
                        onClick={() => onDelete(query._id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )}
        </div>
    );
};

// --- MAIN PAGE ---

const AgronomistDashboard = () => {
    const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard' | 'queries' | 'reports'
    const [pendingData, setPendingData] = useState({ soil: [], yield: [], fertilizer: [], disease: [] });
    const [queries, setQueries] = useState([]);
    const [answeredQueries, setAnsweredQueries] = useState([]);
    const [queryTab, setQueryTab] = useState('pending'); // 'pending' | 'answered'
    const [verifiedQueries, setVerifiedQueries] = useState([]);
    const [newVerifiedQuery, setNewVerifiedQuery] = useState({ question: '', answer: '', category: 'general', trendScore: 50 });
    const [isAddVerifiedOpen, setIsAddVerifiedOpen] = useState(false);
    const [expertStats, setExpertStats] = useState({ totalValidations: 0, verifiedContributions: 0, accuracyRate: 0, lastAudit: 'N/A' });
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
            const pdRes = await axios.get(`${API_URL}/queries/pending`, { headers: { Authorization: `Bearer ${token}` } });
            setQueries(pdRes.data.data);
            
            const ansRes = await axios.get(`${API_URL}/queries/answered`, { headers: { Authorization: `Bearer ${token}` } });
            setAnsweredQueries(ansRes.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchVerifiedQueries = useCallback(async () => {
        try {
            const res = await verifiedQueryService.getQueries();
            setVerifiedQueries(res.data.data);
        } catch (err) {
            console.error("Failed to fetch verified queries", err);
        }
    }, []);

    const fetchExpertStats = useCallback(async () => {
        setLoading(true);
        try {
            const data = await expertService.getExpertStats();
            setExpertStats(data);
        } catch (error) {
            console.error("Fetch Expert Stats Error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeSection === 'dashboard') fetchDashboardData();
        if (activeSection === 'queries') fetchQueries();
        if (activeSection === 'verified') fetchVerifiedQueries();
        if (activeSection === 'reports') fetchExpertStats();
    }, [activeSection, fetchDashboardData, fetchQueries, fetchVerifiedQueries, fetchExpertStats]);

    const handleReviewAction = async (type, id, status, feedback, correction) => {
        setActionLoading(id);
        try {
            await expertService.submitReview({ type, id, status, feedback, correction });
            setPendingData(prev => ({ 
                ...prev, 
                [type]: prev[type].map(item => item._id === id ? { ...item, reviewStatus: status, agronomistFeedback: feedback } : item) 
            }));
            showToast('Review submitted successfully', 'success');
        } catch (error) {
            showToast('Action failed', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    const handleAnswerQuery = async (id, answer, isEditing = false) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`${API_URL}/queries/${id}/answer`, { answer }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (isEditing) {
                setAnsweredQueries(prev => prev.map(q => q._id === id ? res.data.data : q));
                showToast('Reply updated successfully!', 'success');
            } else {
                setQueries(prev => prev.filter(q => q._id !== id));
                setAnsweredQueries(prev => [res.data.data, ...prev]);
                showToast('Reply sent successfully!', 'success');
            }
        } catch (error) {
            showToast('Failed to send reply', 'error');
        }
    };
    
    const handleDeleteAnswer = async (id) => {
        if (!window.confirm("Undo reply? This will return the question to the pending queue.")) return;
        
        try {
            const token = localStorage.getItem('token');
            const res = await axios.delete(`${API_URL}/queries/${id}/answer`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setAnsweredQueries(prev => prev.filter(q => q._id !== id));
            setQueries(prev => [...prev, res.data.data]);
            showToast('Reply undid and moved to pending.', 'info');
        } catch (error) {
            showToast('Failed to undo reply.', 'error');
        }
    };

    const handleSaveVerifiedQuery = async (e) => {
        e.preventDefault();
        try {
            const res = await verifiedQueryService.createQuery(newVerifiedQuery);
            setVerifiedQueries(prev => [res.data.data, ...prev]);
            setNewVerifiedQuery({ question: '', answer: '', category: 'general', trendScore: 50 });
            setIsAddVerifiedOpen(false);
            showToast('Trending Query Added!', 'success');
        } catch (err) {
            showToast('Failed to add query', 'error');
        }
    };

    const handleDeleteVerifiedQuery = async (id) => {
        if (!confirm('Are you sure you want to delete this verified query?')) return;
        try {
            await verifiedQueryService.deleteQuery(id);
            setVerifiedQueries(prev => prev.filter(q => q._id !== id));
            showToast('Query Deleted', 'success');
        } catch (err) {
            showToast('Failed to delete query', 'error');
        }
    };

    const mainTabs = [
        { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={20} /> },
        { id: 'analytics', label: 'Agricultural Analytics', icon: <Activity size={20} /> },
        { id: 'queries', label: 'Farmer Queries', icon: <Search size={20} /> },
        { id: 'verified', label: 'Chatbot Q&A', icon: <TrendingUp size={20} /> },
        { id: 'reports', label: 'My Reports', icon: <FileText size={20} /> }
    ];

    const dashboardTabs = [
        { id: 'crop', label: 'Crop' },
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
                <header className="mb-10">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                            <Leaf size={32} />
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Agronomist Workspace</h1>
                    </div>
                    <p className="text-slate-500 text-lg">Manage crop reviews and farmer interactions.</p>
                </header>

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
                                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100'
                                        : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
                                        }`}
                                >
                                    {tab.label} <span className="ml-1 opacity-60 text-xs">({pendingData[tab.id === 'crop' ? 'soil' : tab.id]?.length || 0})</span>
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

                        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-slate-800 font-black text-xl">AI Model Integrity & Performance</h3>
                                    <p className="text-slate-500 text-xs">Technical metrics for agricultural prediction engines.</p>
                                </div>
                                <div className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                    System Optimized
                                </div>
                            </div>
                            <div className="grid md:grid-cols-3 gap-8">
                                <div className="md:col-span-2">
                                    <ModelPerformanceChart />
                                </div>
                                <div className="flex flex-col justify-center space-y-4">
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                        <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">Average Accuracy</div>
                                        <div className="text-2xl font-black text-emerald-600">94.2%</div>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                        <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">Response Time</div>
                                        <div className="text-2xl font-black text-blue-600">85ms</div>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                        <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">Data Coverage</div>
                                        <div className="text-2xl font-black text-violet-600">96.8%</div>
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

                        <div className="flex gap-4 mb-6 border-b border-slate-200">
                            <button
                                onClick={() => setQueryTab('pending')}
                                className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${queryTab === 'pending' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500'}`}
                            >
                                Pending {queries.length > 0 && <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-xs">{queries.length}</span>}
                            </button>
                            <button
                                onClick={() => setQueryTab('answered')}
                                className={`pb-3 px-2 text-sm font-bold border-b-2 transition-colors ${queryTab === 'answered' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-slate-500'}`}
                            >
                                Answered History
                            </button>
                        </div>

                        {loading ? (
                            <SkeletonLoader count={3} />
                        ) : queryTab === 'pending' ? (
                            queries.length > 0 ? (
                                queries.map(q => <QueryCard key={q._id} query={q} onAnswer={handleAnswerQuery} onDelete={handleDeleteAnswer} queryTab={queryTab} />)
                            ) : (
                                <div className="text-center py-20 bg-white rounded-xl border border-slate-100 text-slate-400 mt-4">
                                    <Search size={48} className="mx-auto mb-3 opacity-20" />
                                    <p>No new queries found.</p>
                                </div>
                            )
                        ) : (
                            answeredQueries.length > 0 ? (
                                answeredQueries.map(q => <QueryCard key={q._id} query={q} onAnswer={handleAnswerQuery} onDelete={handleDeleteAnswer} queryTab={queryTab} />)
                            ) : (
                                <div className="text-center py-20 bg-white rounded-xl border border-slate-100 text-slate-400 mt-4">
                                    <CheckCircle size={48} className="mx-auto mb-3 opacity-20" />
                                    <p>No answered queries found.</p>
                                </div>
                            )
                        )}
                    </div>
                )}

                {activeSection === 'verified' && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-black text-slate-800">Global Chatbot Research Q&A</h2>
                                    <p className="text-sm text-slate-500">Manage verified trending questions that appear in the chatbot for all farmers.</p>
                                </div>
                                <button
                                    onClick={() => setIsAddVerifiedOpen(!isAddVerifiedOpen)}
                                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold transition-all shadow-lg shadow-emerald-100"
                                >
                                    {isAddVerifiedOpen ? <X size={18} /> : <Plus size={18} />}
                                    {isAddVerifiedOpen ? 'Cancel' : 'Add Trending Query'}
                                </button>
                            </div>

                            {isAddVerifiedOpen && (
                                <form onSubmit={handleSaveVerifiedQuery} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
                                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Question for Chatbot</label>
                                            <input
                                                type="text"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                                placeholder="e.g. What are the best crops for Monsoon?"
                                                value={newVerifiedQuery.question}
                                                onChange={e => setNewVerifiedQuery({ ...newVerifiedQuery, question: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category & Priority</label>
                                            <div className="flex gap-2">
                                                <select
                                                    className="flex-1 p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none appearance-none"
                                                    value={newVerifiedQuery.category}
                                                    onChange={e => setNewVerifiedQuery({ ...newVerifiedQuery, category: e.target.value })}
                                                >
                                                    <option value="general">General</option>
                                                    <option value="soil">Soil</option>
                                                    <option value="crop">Crop</option>
                                                    <option value="market">Market</option>
                                                </select>
                                                <input
                                                    type="number"
                                                    className="w-24 p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                                    placeholder="Score"
                                                    value={newVerifiedQuery.trendScore}
                                                    onChange={e => setNewVerifiedQuery({ ...newVerifiedQuery, trendScore: parseInt(e.target.value) || 0 })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-1 mb-6">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Verified Expert Answer</label>
                                        <textarea
                                            className="w-full p-3 bg-white border border-slate-200 rounded-xl h-24 resize-none focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                                            placeholder="Provide the scientific or expert answer here..."
                                            value={newVerifiedQuery.answer}
                                            onChange={e => setNewVerifiedQuery({ ...newVerifiedQuery, answer: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="flex justify-end gap-3">
                                        <button
                                            type="submit"
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-100"
                                        >
                                            <Save size={18} /> Save & Publish Globally
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div className="overflow-hidden rounded-xl border border-slate-100">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100">
                                            <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Question & Verified Answer</th>
                                            <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                                            <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Trend Score</th>
                                            <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {verifiedQueries.map((q) => (
                                            <tr key={q._id} className="hover:bg-slate-50 transition-colors">
                                                <td className="p-4">
                                                    <div className="font-bold text-slate-700 mb-1">{q.question}</div>
                                                    <div className="text-xs text-slate-500 line-clamp-1">{q.answer}</div>
                                                </td>
                                                <td className="p-4">
                                                    <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-[10px] font-bold uppercase border border-blue-100">{q.category}</span>
                                                </td>
                                                <td className="p-4 text-center">
                                                    <div className="flex items-center justify-center gap-1 text-emerald-600 font-bold">
                                                        <TrendingUp size={12} /> {q.trendScore || 0}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <button
                                                        onClick={() => handleDeleteVerifiedQuery(q._id)}
                                                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {verifiedQueries.length === 0 && !loading && (
                                            <tr>
                                                <td colSpan="4" className="p-12 text-center text-slate-400 italic">No verified research queries found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeSection === 'reports' && (
                    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl">
                        {/* Performance Pulse Header */}
                        <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h2 className="text-xl font-black text-slate-800">Performance Pulse</h2>
                            <div className="flex items-center gap-2 bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider">
                                <TrendingUp size={14} /> LIVE Insights
                            </div>
                        </div>

                        {/* Top Stats Grid */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-2xl border-l-4 border-l-emerald-500 shadow-sm">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Validated</div>
                                <div className="text-4xl font-black text-slate-800">{expertStats.totalValidations}</div>
                                <div className="text-xs text-slate-500 mt-2 font-medium">Total Queries</div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl border-l-4 border-l-blue-500 shadow-sm">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Accuracy</div>
                                <div className="text-4xl font-black text-slate-800">{expertStats.accuracyRate}%</div>
                                <div className="text-xs text-slate-500 mt-2 font-medium">Model Alignment</div>
                            </div>
                        </div>

                        {/* Recent Activity List */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h3 className="text-lg font-black text-slate-800 mb-6">Recent Industry Activity</h3>

                            {loading ? (
                                <SkeletonLoader count={3} />
                            ) : expertStats.recentActivities && expertStats.recentActivities.length > 0 ? (
                                <div className="space-y-4">
                                    {expertStats.recentActivities.map((activity, index) => (
                                        <div 
                                            key={index} 
                                            onClick={() => {
                                                setActiveSection('dashboard');
                                                if (activity.type === 'Crop Analysis' || activity.type === 'Soil Analysis' || activity.type === 'Soil') setActiveTab('crop');
                                                else if (activity.type === 'Yield' || activity.type === 'Yield Forecast') setActiveTab('yield');
                                                else if (activity.type === 'Fertilizer') setActiveTab('fertilizer');
                                                else setActiveTab('disease');
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                            className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all cursor-pointer group"
                                        >
                                            <div className={`p-4 rounded-xl transition-transform group-hover:scale-110 ${
                                                activity.type === 'Crop Analysis' ? 'bg-emerald-100 text-emerald-600' :
                                                activity.type === 'Yield' || activity.type === 'Yield Forecast' ? 'bg-blue-100 text-blue-600' :
                                                activity.type === 'Fertilizer' ? 'bg-amber-100 text-amber-600' :
                                                'bg-violet-100 text-violet-600'
                                            }`}>
                                                {activity.type === 'Crop Analysis' ? <FlaskConical size={24} /> :
                                                 activity.type === 'Yield' || activity.type === 'Yield Forecast' ? <TrendingUp size={24} /> :
                                                 activity.type === 'Fertilizer' ? <Leaf size={24} /> :
                                                 <Bug size={24} />}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-slate-800 text-sm mb-1">
                                                    {activity.title === 'Forecast Verified' ? 'Yield Verified' : activity.title}
                                                </h4>
                                                <p className="text-xs text-slate-500 line-clamp-1 mb-1">
                                                    {activity.desc || "Verified technical parameters and provided corrective guidance."}
                                                </p>
                                                {activity.details && (
                                                    <p className="text-[10px] text-slate-400 font-mono truncate">
                                                        {activity.details}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1">Verified</div>
                                                <div className="text-[10px] text-slate-400">{new Date(activity.date).toLocaleDateString()} at {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-amber-50 border border-amber-200 border-dashed rounded-xl p-6 text-center">
                                    <p className="text-sm font-medium text-amber-800 italic">
                                        No recent validation activity recorded. Start validating pending queries to generate insights.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgronomistDashboard;
