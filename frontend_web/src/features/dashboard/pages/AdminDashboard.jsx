import { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Users, Activity, AlertTriangle, Shield, Trash2, Edit, Save, X, UploadCloud, Database, Play, Bug, MessageSquare, Settings, CheckCircle, Plus, TrendingUp, HelpCircle, FileText, Leaf } from 'lucide-react';
import { Skeleton } from 'boneyard-js/react';
import { useToast } from '../../../context/ToastContext';
import adminService from '../../../services/adminService';
import agronomistService from '../../agronomist/services/agronomistService';
import supportService from '../../../services/supportService';
import verifiedQueryService from '../../../services/verifiedQueryService';
import ApplicationsTable from '../components/ApplicationsTable';
import ApplicationsChart from '../components/charts/ApplicationsChart';
import RegionalProductivityChart from '../components/charts/RegionalProductivityChart';
import AgriculturalTrendsChart from '../components/charts/AgriculturalTrendsChart';
import ModelPerformanceChart from '../components/charts/ModelPerformanceChart';
import RadarLoader from '../../../components/common/RadarLoader';

const StatCard = ({ label, value, icon, color }) => (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            {icon}
        </div>
        <h3 className="text-slate-500 text-[10px] sm:text-sm font-medium mb-1 uppercase tracking-wider">{label}</h3>
        <div className={`text-xl sm:text-2xl font-black ${color.replace('text-', 'text-')}`}>{value}</div>
    </div>
);

const UserRow = ({ user, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [role, setRole] = useState(user.role);

    const handleSave = () => {
        onUpdate(user._id, role);
        setIsEditing(false);
    };

    return (
        <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
            <td className="p-4 gap-3 flex items-center">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                    {user.name?.charAt(0)}
                </div>
                <div>
                    <div className="font-medium text-slate-900">{user.name}</div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                </div>
            </td>
            <td className="p-4">
                {isEditing ? (
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-sm outline-none focus:border-emerald-500 text-slate-900"
                    >
                        <option value="user">User</option>
                        <option value="agronomist">Agronomist</option>
                        <option value="admin">Admin</option>
                    </select>
                ) : (
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${user.role === 'admin' ? 'bg-red-100 text-red-600' :
                        user.role === 'agronomist' ? 'bg-purple-100 text-purple-600' :
                            'bg-slate-100 text-slate-600'
                        }`}>
                        {user.role}
                    </span>
                )}
            </td>
            <td className="p-4 text-slate-500 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
            <td className="p-4 flex gap-2">
                {isEditing ? (
                    <>
                        <button onClick={handleSave} className="p-1.5 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100"><Save size={14} /></button>
                        <button onClick={() => setIsEditing(false)} className="p-1.5 bg-slate-100 text-slate-500 rounded hover:bg-slate-200"><X size={14} /></button>
                    </>
                ) : (
                    <button onClick={() => setIsEditing(true)} className="p-1.5 hover:bg-slate-100 text-slate-500 rounded transition-colors"><Edit size={14} /></button>
                )}
                <button
                    onClick={() => {
                        if (confirm('Are you sure you want to delete this user?')) onDelete(user._id);
                    }}
                    className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors"
                >
                    <Trash2 size={14} />
                </button>
            </td>
        </tr>
    );
};

const BugRow = ({ bug }) => (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
        <td className="p-4">
            <div className="font-bold text-slate-900 mb-1">{bug.title}</div>
            <div className="text-xs text-slate-500 line-clamp-1">{bug.description}</div>
        </td>
        <td className="p-4">
            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${bug.priority === 'critical' ? 'bg-red-100 text-red-600 border border-red-200' :
                bug.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                    'bg-slate-100 text-slate-600'
                }`}>
                {bug.priority}
            </span>
        </td>
        <td className="p-4 text-xs text-slate-500">
            {new Date(bug.createdAt).toLocaleDateString()}
        </td>
        <td className="p-4">
            <span className={`px-2 py-1 rounded text-xs border ${bug.status === 'open' ? 'border-blue-200 text-blue-600 bg-blue-50' :
                bug.status === 'resolved' ? 'border-green-200 text-green-600 bg-green-50' :
                    'border-slate-200 text-slate-500 bg-slate-50'
                }`}>
                {bug.status}
            </span>
        </td>
    </tr>
)

const VerifiedQueryRow = ({ query, onDelete, onEdit }) => (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
        <td className="p-4">
            <div className="font-bold text-slate-900 mb-1">{query.question}</div>
            <div className="text-xs text-slate-500 line-clamp-2">{query.answer}</div>
        </td>
        <td className="p-4">
            <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-blue-50 text-blue-600 border border-blue-200">
                {query.category}
            </span>
        </td>
        <td className="p-4 text-xs font-black text-slate-400">
            <div className="flex items-center gap-1">
                <TrendingUp size={10} className="text-emerald-500" />
                {query.trendScore || 0}
            </div>
        </td>
        <td className="p-4">
            <div className="flex gap-2">
                <button
                    onClick={() => onEdit(query)}
                    className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-emerald-500 rounded transition-colors"
                >
                    <Edit size={14} />
                </button>
                <button
                    onClick={() => {
                        if (confirm('Delete this verified query?')) onDelete(query._id);
                    }}
                    className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </td>
    </tr>
);

const DiseaseCureRow = ({ cure, onEdit, onDelete }) => (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
        <td className="p-4">
            <div className="font-bold text-slate-900 mb-1">{cure.displayName}</div>
            <div className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">{cure.diseaseName}</div>
        </td>
        <td className="p-4">
            <span className="px-2 py-1 rounded text-[10px] font-black uppercase bg-emerald-50 text-emerald-600 border border-emerald-200">
                {cure.cropType}
            </span>
        </td>
        <td className="p-4 text-xs text-slate-600 max-w-xs truncate">
            {cure.treatment}
        </td>
        <td className="p-4 flex gap-2">
            <button onClick={() => onEdit(cure)} className="p-1.5 hover:bg-slate-100 text-slate-500 rounded transition-colors"><Edit size={14} /></button>
            <button
                onClick={() => {
                    if (confirm('Delete this disease cure?')) onDelete(cure._id);
                }}
                className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors"
            >
                <Trash2 size={14} />
            </button>
        </td>
    </tr>
);

const AdminDashboard = () => {
    const location = useLocation();
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({ users: 0, activeModels: 4, systemHealth: 'Healthy' });
    const [applications, setApplications] = useState([]);
    const [bugs, setBugs] = useState([]);
    const [verifiedQueries, setVerifiedQueries] = useState([]);
    const [diseaseCures, setDiseaseCures] = useState([]);
    const [legalContents, setLegalContents] = useState([]);
    const [deletionRequests, setDeletionRequests] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');
    const [chatLimit, setChatLimit] = useState(2);
    const { showToast } = useToast();

    // New Query Form State
    const [newQuery, setNewQuery] = useState({ question: '', answer: '', category: 'general', trendScore: 50 });
    const [showAddQuery, setShowAddQuery] = useState(false);
    const [editingQueryId, setEditingQueryId] = useState(null);

    // Disease Cure Form State
    const [showAddCure, setShowAddCure] = useState(false);
    const [newCure, setNewCure] = useState({ diseaseName: '', displayName: '', treatment: '', cropType: 'Rice' });

    // Legal Editor State
    const [editingLegal, setEditingLegal] = useState(null);
    const [legalJsonInput, setLegalJsonInput] = useState('');
    const [isJsonMode, setIsJsonMode] = useState(false);
    const [legalSections, setLegalSections] = useState([]);
    const [legalIntroduction, setLegalIntroduction] = useState('');
    const [legalFooter, setLegalFooter] = useState({});
    const [faqItems, setFaqItems] = useState([]);
    const [newFaqItem, setNewFaqItem] = useState({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
    const [showAddFaq, setShowAddFaq] = useState(false);
    const [editingFaqIdx, setEditingFaqIdx] = useState(null);
    const [editingSectionIdx, setEditingSectionIdx] = useState(null);
    const [newSection, setNewSection] = useState({ title: '', body: '', subsections: [], list: [] });

    // Alert Form State
    const [showAddAlert, setShowAddAlert] = useState(false);
    const [newAlert, setNewAlert] = useState({ type: 'general', title: '', message: '', icon: 'Bell', priority: 0, language: 'en' });
    const [editingAlertId, setEditingAlertId] = useState(null);

    const refreshData = useCallback(async () => {
        try {
            const [
                usersRes,
                statsRes,
                appsRes,
                bugsRes,
                settingsRes,
                queriesRes,
                curesRes,
                legalRes,
                alertsRes,
                activitiesRes
            ] = await Promise.all([
                adminService.getUsers(),
                adminService.getSystemStats(),
                agronomistService.getAllApplications(),
                supportService.getBugs(),
                adminService.getSettings(),
                verifiedQueryService.getQueries(),
                adminService.getDiseaseCures(),
                adminService.getLegalContents(),
                adminService.getAdminAlerts(),
                adminService.getSystemActivities()
            ]);

            setUsers(usersRes.data.data);
            setStats(statsRes.data.data);
            setApplications(appsRes.data.data);
            setBugs(bugsRes.data.data);
            setChatLimit(settingsRes.data.data.chatLimitPer24h);
            setVerifiedQueries(queriesRes.data.data);
            setDiseaseCures(curesRes.data.data);
            setLegalContents(legalRes.data.data);
            setAlerts(alertsRes.data.data);
            setActivities(activitiesRes.data.data);
            const deletionRes = await adminService.getDeletionRequests();
            setDeletionRequests(deletionRes.data.data);
        } catch (err) {
            console.error("Failed to load admin data", err);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadFaq = useCallback(async (lang) => {
        try {
            const res = await adminService.getLegalByType('faq', lang);
            setEditingLegal(res.data.data);
            setFaqItems(res.data.data.content?.faqs || []);
        } catch (err) {
            showToast(`FAQ for ${lang} not found. Create it in Legal Hub first.`, 'info');
            setEditingLegal(null);
            setFaqItems([]);
        }
    }, [showToast]);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    useEffect(() => {
        if (location.hash === '#applications') setActiveTab('requests');
        if (location.hash === '#users') setActiveTab('users');
        if (location.hash === '#verified') setActiveTab('verified');
        if (location.hash === '#faq') {
            setActiveTab('faq');
            loadFaq('en');
        }
        if (location.hash === '#ai') setActiveTab('ai');
        if (location.hash === '#system') setActiveTab('system');
        if (location.hash === '#bugs') setActiveTab('bugs');
        if (location.hash === '#cures') setActiveTab('cures');
        if (location.hash === '#legal') setActiveTab('legal');
        if (location.hash === '#alerts') setActiveTab('alerts');
        if (location.hash === '#reports') setActiveTab('reports');
    }, [location.hash, loadFaq]);

    const handleAlertSave = async (e) => {
        e.preventDefault();
        try {
            if (editingAlertId) {
                await adminService.updateAlert(editingAlertId, newAlert);
                showToast('Alert Updated', 'success');
            } else {
                await adminService.createAlert(newAlert);
                showToast('Alert Created', 'success');
            }
            setNewAlert({ type: 'general', title: '', message: '', icon: 'Bell', priority: 0, language: 'en' });
            setEditingAlertId(null);
            setShowAddAlert(false);
            refreshData();
        } catch (err) {
            showToast('Failed to save alert', 'error');
        }
    };

    const handleAlertDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this alert?')) return;
        try {
            await adminService.deleteAlert(id);
            showToast('Alert Deleted', 'success');
            refreshData();
        } catch (err) {
            showToast('Failed to delete alert', 'error');
        }
    };

    const handleEditAlert = (alert) => {
        setNewAlert(alert);
        setEditingAlertId(alert._id);
        setShowAddAlert(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleUserUpdate = async (id, role) => {
        try {
            await adminService.updateUserRole(id, role);
            setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
        } catch (err) {
            showToast('Failed to update role', 'error');
        }
    };

    const handleUserDelete = async (id) => {
        try {
            await adminService.deleteUser(id);
            setUsers(prev => prev.filter(u => u._id !== id));
        } catch (err) {
            showToast('Failed to delete user', 'error');
        }
    };

    const handleQueryDelete = async (id) => {
        try {
            await verifiedQueryService.deleteQuery(id);
            setVerifiedQueries(prev => prev.filter(q => q._id !== id));
        } catch (err) {
            showToast('Failed to delete query', 'error');
        }
    };

    const handleCreateQuery = async (e) => {
        e.preventDefault();
        try {
            const { question, answer, category, trendScore } = newQuery;
            const cleanData = { question, answer, category, trendScore };
            if (editingQueryId) {
                const res = await verifiedQueryService.updateQuery(editingQueryId, cleanData);
                setVerifiedQueries(prev => prev.map(q => q._id === editingQueryId ? res.data.data : q));
                showToast('Verified Query Updated!', 'success');
            } else {
                const res = await verifiedQueryService.createQuery(cleanData);
                setVerifiedQueries(prev => [res.data.data, ...prev]);
                showToast('Verified Query Added!', 'success');
            }
            setNewQuery({ question: '', answer: '', category: 'general', trendScore: 50 });
            setShowAddQuery(false);
            setEditingQueryId(null);
        } catch (err) {
            showToast('Failed to save query', 'error');
        }
    };

    const handleEditQuery = (query) => {
        setNewQuery({ question: query.question, answer: query.answer, category: query.category, trendScore: query.trendScore || 50 });
        setEditingQueryId(query._id);
        setShowAddQuery(true);
        window.scrollTo({ top: 300, behavior: 'smooth' });
    };

    const handleAppAction = async (id, status) => {
        try {
            await agronomistService.updateApplicationStatus(id, status);
            setApplications(prev => prev.filter(app => app._id !== id));
            showToast(`Application ${status}`, 'success');
        } catch (err) {
            showToast('Action failed', 'error');
        }
    };

    const handleRetrain = () => {
        const confirmTrain = confirm("Are you sure you want to improve/retrain the AI models with the latest verified data? This may take several minutes.");
        if (confirmTrain) {
            showToast("Retraining initiated. Admin will be notified upon completion.", 'info');
        }
    };

    const handleUpdateSettings = async () => {
        try {
            await adminService.updateSettings({ chatLimitPer24h: chatLimit });
            showToast("Configuration updated successfully", 'success');
        } catch (err) {
            showToast("Failed to update settings", 'error');
        }
    };

    useEffect(() => {
        if (activeTab === 'faq' && (!editingLegal || editingLegal.type !== 'faq')) {
            loadFaq('en');
        }
    }, [activeTab, editingLegal, loadFaq]);

    const handleCureSave = async (e) => {
        e.preventDefault();
        try {
            const res = await adminService.createOrUpdateDiseaseCure(newCure);
            const savedCure = res.data.data;
            setDiseaseCures(prev => {
                const exists = prev.find(c => c._id === savedCure._id || c.diseaseName === savedCure.diseaseName);
                if (exists) return prev.map(c => (c._id === savedCure._id || c.diseaseName === savedCure.diseaseName) ? savedCure : c);
                return [savedCure, ...prev];
            });
            setNewCure({ diseaseName: '', displayName: '', treatment: '', cropType: 'Rice' });
            setShowAddCure(false);
            showToast('Disease Knowledge Updated!', 'success');
        } catch (err) {
            showToast('Failed to save cure info', 'error');
        }
    };

    const handleCureDelete = async (id) => {
        try {
            await adminService.deleteDiseaseCure(id);
            setDiseaseCures(prev => prev.filter(c => c._id !== id));
            showToast('Disease cure removed', 'success');
        } catch (err) {
            showToast('Failed to delete cure', 'error');
        }
    };

    const handleEditCure = (cure) => {
        setNewCure(cure);
        setShowAddCure(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEditLegal = async (type) => {
        try {
            const res = await adminService.getLegalByType(type);
            const data = res.data.data;
            setEditingLegal(data);
            setLegalJsonInput(JSON.stringify(data.content, null, 4));

            // Initialize structured states
            if (type === 'faq') {
                setFaqItems(data.content?.faqs || []);
            } else {
                setLegalSections(data.content?.sections || []);
                setLegalIntroduction(data.content?.introduction || '');
                setLegalFooter(data.content?.footer || {});
            }

            setIsJsonMode(false);
            window.scrollTo({ top: 300, behavior: 'smooth' });
        } catch (err) {
            showToast('Failed to load policy data', 'error');
        }
    };

    const handleSaveLegal = async () => {
        try {
            let content;
            if (isJsonMode) {
                content = JSON.parse(legalJsonInput);
            } else {
                if (editingLegal.type === 'faq') {
                    content = { faqs: faqItems };
                } else {
                    content = {
                        ...editingLegal.content,
                        sections: legalSections,
                        introduction: legalIntroduction,
                        footer: legalFooter
                    };
                }
            }

            const currentVersion = editingLegal.version?.replace(/^v/, '') || '1.0';
            await adminService.updateLegalContent({
                type: editingLegal.type,
                title: editingLegal.title,
                language: editingLegal.language || 'en',
                content,
                version: (parseFloat(currentVersion) + 0.1).toFixed(1)
            });
            showToast('Cloud Policy Updated Successfully!', 'success');
            setEditingLegal(null);
            refreshData();
        } catch (err) {
            showToast(isJsonMode ? 'Invalid JSON format or Update error' : 'Failed to save changes', 'error');
        }
    };

    // Simplified loading: we use Skeletons now for sub-sections
    // but keep RadarLoader for the very first mount if desired
    // if (loading && users.length === 0) return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6"><RadarLoader /></div>;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
            <Helmet>
                <title>Admin Portal | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
                <header className="mb-6 sm:mb-10">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-2">
                        <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 w-fit">
                            <Shield size={32} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Admin Dashboard</h1>
                    </div>
                    <p className="text-slate-500 text-base sm:text-lg">System overview and management portal.</p>
                </header>

                {/* Stats Grid */}
                <Skeleton name="stats-grid" loading={loading} count={5}>
                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-8">
                        <StatCard label="Total Users" value={stats.users} icon={<Users size={32} />} color="text-blue-500" />
                        <StatCard label="Verified Q&A" value={verifiedQueries.length} icon={<CheckCircle size={32} />} color="text-purple-500" />
                        <StatCard label="Disease Cures" value={diseaseCures.length} icon={<Database size={32} />} color="text-emerald-500" />
                        <StatCard label="Pending Requests" value={applications.length} icon={<AlertTriangle size={32} />} color="text-yellow-500" />
                        <StatCard label="System Status" value={stats.systemHealth} icon={<Shield size={32} />} color="text-green-500" />
                    </div>
                </Skeleton>

                {/* Tabs */}
                <div className="flex gap-4 border-b border-slate-200 mb-6 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
                    {['users', 'alerts', 'reports', 'faq', 'verified', 'cures', 'legal', 'requests', 'bugs', 'system', 'ai'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 text-sm font-bold uppercase tracking-wide border-b-2 transition-colors whitespace-nowrap ${activeTab === tab
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {tab === 'users' ? 'Users' :
                                tab === 'alerts' ? 'Alerts' :
                                    tab === 'reports' ? 'System Reports' :
                                        tab === 'faq' ? 'App FAQ' :
                                        tab === 'verified' ? 'Verified Q&A' :
                                            tab === 'legal' ? 'Legal Hub' :
                                                tab === 'requests' ? 'Agronomist' :
                                                    tab === 'bugs' ? 'Bugs' :
                                                        tab === 'cures' ? 'Cures' :
                                                            tab === 'system' ? 'Analytics' :
                                                                tab === 'ai' ? 'AI Control' :
                                                                    tab}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <Skeleton name="admin-content" loading={loading} count={1}>
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                        {activeTab === 'users' && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                                        <tr>
                                            <th className="p-4">User</th>
                                            <th className="p-4">Role</th>
                                            <th className="p-4">Joined</th>
                                            <th className="p-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {users.map(user => (
                                            <UserRow key={user._id} user={user} onUpdate={handleUserUpdate} onDelete={handleUserDelete} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'alerts' && (
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Broadcast Alerts</h3>
                                        <p className="text-slate-500 text-sm">Manage emergency banners and info flashes for mobile/web apps.</p>
                                    </div>
                                    <button onClick={() => { setShowAddAlert(!showAddAlert); setEditingAlertId(null); setNewAlert({ type: 'general', title: '', message: '', icon: 'Bell', priority: 0, language: 'en' }); }} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded flex items-center gap-2 shadow-sm font-bold text-sm">
                                        <Plus size={16} /> Create Alert
                                    </button>
                                </div>

                                {showAddAlert && (
                                    <form onSubmit={handleAlertSave} className="bg-slate-50 p-6 rounded-lg mb-6 border border-slate-200 animate-fade-in shadow-inner">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Alert Title</label>
                                                <input
                                                    type="text"
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    value={newAlert.title}
                                                    onChange={e => setNewAlert({ ...newAlert, title: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                                                <select
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    value={newAlert.type}
                                                    onChange={e => setNewAlert({ ...newAlert, type: e.target.value })}
                                                >
                                                    <option value="general">General Info</option>
                                                    <option value="weather">Weather Alert</option>
                                                    <option value="sowing">Sowing Period</option>
                                                    <option value="market">Market Update</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Language</label>
                                                <select
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    value={newAlert.language}
                                                    onChange={e => setNewAlert({ ...newAlert, language: e.target.value })}
                                                >
                                                    <option value="en">English (EN)</option>
                                                    <option value="hi">Hindi (HI)</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority (Higher = Top)</label>
                                                <input
                                                    type="number"
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    value={newAlert.priority}
                                                    onChange={e => setNewAlert({ ...newAlert, priority: parseInt(e.target.value) })}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Icon (Lucide)</label>
                                                <select
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    value={newAlert.icon}
                                                    onChange={e => setNewAlert({ ...newAlert, icon: e.target.value })}
                                                >
                                                    <option value="Bell">Bell (Default)</option>
                                                    <option value="CloudRain">Rain (Weather)</option>
                                                    <option value="Sprout">Sprout (Sowing)</option>
                                                    <option value="TrendingUp">Trending (Market)</option>
                                                    <option value="AlertTriangle">Triangle (Emergency)</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Message Content</label>
                                            <textarea
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full mb-4 h-24 focus:ring-2 focus:ring-emerald-500 outline-none"
                                                value={newAlert.message}
                                                onChange={e => setNewAlert({ ...newAlert, message: e.target.value })}
                                                required
                                            ></textarea>
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <button type="button" onClick={() => setShowAddAlert(false)} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 rounded text-slate-700 font-medium">Cancel</button>
                                            <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white font-bold shadow-sm">{editingAlertId ? 'Update Alert' : 'Save Alert'}</button>
                                        </div>
                                    </form>
                                )}

                                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black border-b border-slate-200">
                                            <tr>
                                                <th className="p-4">Title & Language</th>
                                                <th className="p-4">Message</th>
                                                <th className="p-4">Priority</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 italic text-sm">
                                            {alerts.length > 0 ? alerts.map(alert => (
                                                <tr key={alert._id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="p-4">
                                                        <div className="font-bold text-slate-900 truncate max-w-[150px]">{alert.title}</div>
                                                        <div className="text-[10px] uppercase font-black text-emerald-600">{alert.language} • {alert.type}</div>
                                                    </td>
                                                    <td className="p-4 text-slate-500 line-clamp-1 max-w-xs">{alert.message}</td>
                                                    <td className="p-4 font-mono text-xs">{alert.priority}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${alert.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                                            {alert.isActive ? 'Active' : 'Hidden'}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 flex gap-2">
                                                        <button onClick={() => handleEditAlert(alert)} className="p-1.5 hover:bg-slate-100 text-slate-500 rounded"><Edit size={14} /></button>
                                                        <button onClick={() => handleAlertDelete(alert._id)} className="p-1.5 hover:bg-red-50 text-red-400 rounded"><Trash2 size={14} /></button>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">No alerts found. Create one above!</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Performance Pulse</h3>
                                        <p className="text-slate-500 text-sm">Real-time system activities and agricultural verifications feed.</p>
                                    </div>
                                    <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                        <span className="text-[10px] font-black text-emerald-700 uppercase tracking-tighter">Live System Feed</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {activities.length > 0 ? activities.map((activity, idx) => (
                                        <div key={idx} className="bg-white border border-slate-100 p-5 rounded-2xl hover:shadow-xl hover:border-emerald-200 transition-all group cursor-default relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-3">
                                                <div className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                                    activity.type === 'Crop Analysis' ? 'bg-emerald-100 text-emerald-700' :
                                                    activity.type === 'Yield' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-amber-100 text-amber-700'
                                                }`}>
                                                    {activity.type}
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-start gap-4">
                                                <div className={`p-4 rounded-xl transition-transform group-hover:scale-110 ${
                                                    activity.type === 'Crop Analysis' ? 'bg-emerald-50 text-emerald-600' :
                                                    activity.type === 'Yield' ? 'bg-blue-50 text-blue-600' :
                                                    'bg-amber-50 text-amber-600'
                                                }`}>
                                                    {activity.type === 'Crop Analysis' ? <Leaf size={24} /> : 
                                                     activity.type === 'Yield' ? <TrendingUp size={24} /> : 
                                                     <Activity size={24} />}
                                                </div>
                                                <div className="flex-1 pr-8">
                                                    <h4 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-emerald-700 transition-colors">{activity.title}</h4>
                                                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-3">
                                                        {activity.details}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                                                        <span className="text-[10px] font-medium text-slate-400">
                                                            {new Date(activity.date).toLocaleDateString()}
                                                        </span>
                                                        <div className="flex items-center gap-1">
                                                            <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Verified</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                                            <FileText size={48} className="mx-auto text-slate-300 mb-4 opacity-20" />
                                            <p className="text-slate-400 font-medium italic">No recent system activities detected.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'verified' && (
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Verified Research Questions</h3>
                                        <p className="text-slate-500 text-sm">Add custom Q&A to bypass AI limits and provide accurate info.</p>
                                    </div>
                                    <button onClick={() => setShowAddQuery(!showAddQuery)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded flex items-center gap-2 shadow-sm">
                                        <Plus size={16} /> Add New
                                    </button>
                                </div>

                                {showAddQuery && (
                                    <form onSubmit={handleCreateQuery} className="bg-slate-50 p-6 rounded-lg mb-6 border border-slate-200">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <input
                                                type="text"
                                                placeholder="Question (e.g., Best irrigation for wheat?)"
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                value={newQuery.question}
                                                onChange={e => setNewQuery({ ...newQuery, question: e.target.value })}
                                                required
                                            />
                                            <select
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                value={newQuery.category}
                                                onChange={e => setNewQuery({ ...newQuery, category: e.target.value })}
                                            >
                                                <option value="general">General</option>
                                                <option value="crop">Crop</option>
                                                <option value="disease">Disease</option>
                                                <option value="weather">Weather</option>
                                                <option value="market">Market</option>
                                            </select>
                                        </div>
                                        <div className="mb-4">
                                            <textarea
                                                placeholder="Answer (detailed response for the user)"
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                                                rows="3"
                                                value={newQuery.answer}
                                                onChange={e => setNewQuery({ ...newQuery, answer: e.target.value })}
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Trend Priority (High Score = Trending)</label>
                                            <input
                                                type="number"
                                                placeholder="Trend Score (0-100)"
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                value={newQuery.trendScore}
                                                onChange={e => setNewQuery({ ...newQuery, trendScore: parseInt(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <button type="button" onClick={() => { setShowAddQuery(false); setEditingQueryId(null); setNewQuery({ question: '', answer: '', category: 'general', trendScore: 50 }); }} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 rounded text-slate-700 font-medium">Cancel</button>
                                            <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white font-bold shadow-sm">{editingQueryId ? 'Update Query' : 'Save Query'}</button>
                                        </div>
                                    </form>
                                )}

                                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                                            <tr>
                                                <th className="p-4">Question & Answer</th>
                                                <th className="p-4">Category</th>
                                                <th className="p-4">Score</th>
                                                <th className="p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {verifiedQueries.length > 0 ? verifiedQueries.map(q => (
                                                <VerifiedQueryRow key={q._id} query={q} onDelete={handleQueryDelete} onEdit={handleEditQuery} />
                                            )) : (
                                                <tr><td colSpan="4" className="p-8 text-center text-slate-500 italic">No verified queries found. Add one above!</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'requests' && (
                            <div className="p-6">
                                <h3 className="text-lg font-bold mb-4 text-slate-900">Pending Agronomist Applications</h3>
                                {applications.length > 0 ? (
                                    <ApplicationsTable applications={applications} handleAction={handleAppAction} loading={false} />
                                ) : (
                                    <div className="text-slate-500 italic p-4 bg-slate-50 rounded text-center">No pending applications.</div>
                                )}
                            </div>
                        )}

                        {activeTab === 'cures' && (
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Disease Remedy Management</h3>
                                        <p className="text-slate-500 text-sm">Update treatments shown to users after AI identification.</p>
                                    </div>
                                    <button onClick={() => setShowAddCure(!showAddCure)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded flex items-center gap-2 shadow-sm font-bold text-sm">
                                        <Plus size={16} /> New Entry
                                    </button>
                                </div>

                                {showAddCure && (
                                    <form onSubmit={handleCureSave} className="bg-slate-50 p-6 rounded-lg mb-6 border border-slate-200 animate-fade-in shadow-inner">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Internal Class Name (from AI)</label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Potato___Early_Blight"
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                                                    value={newCure.diseaseName}
                                                    onChange={e => setNewCure({ ...newCure, diseaseName: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Human Readable Title</label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Potato Early Blight"
                                                    className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    value={newCure.displayName}
                                                    onChange={e => setNewCure({ ...newCure, displayName: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Crop Classification</label>
                                            <select
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full focus:ring-2 focus:ring-emerald-500 outline-none"
                                                value={newCure.cropType}
                                                onChange={e => setNewCure({ ...newCure, cropType: e.target.value })}
                                            >
                                                {['Rice', 'Potato', 'Corn', 'Sugarcane', 'Wheat', 'Other'].map(c => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Detailed Treatment / Remedy</label>
                                            <textarea
                                                placeholder="Step-by-step instructions for the farmer..."
                                                className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full mb-4 h-32 focus:ring-2 focus:ring-emerald-500 outline-none text-sm leading-relaxed"
                                                value={newCure.treatment}
                                                onChange={e => setNewCure({ ...newCure, treatment: e.target.value })}
                                                required
                                            ></textarea>
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <button type="button" onClick={() => { setShowAddCure(false); setNewCure({ diseaseName: '', displayName: '', treatment: '', cropType: 'Rice' }); }} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 rounded text-slate-700 font-medium">Cancel</button>
                                            <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white font-bold shadow-sm">Save Knowledge</button>
                                        </div>
                                    </form>
                                )}

                                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                                            <tr>
                                                <th className="p-4">Disease Name</th>
                                                <th className="p-4">Crop</th>
                                                <th className="p-4">Remedy Preview</th>
                                                <th className="p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {diseaseCures.length > 0 ? diseaseCures.map(c => (
                                                <DiseaseCureRow key={c._id || c.diseaseName} cure={c} onEdit={handleEditCure} onDelete={handleCureDelete} />
                                            )) : (
                                                <tr><td colSpan="4" className="p-8 text-center text-slate-500 italic">No disease cures found. Add one above!</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'bugs' && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                                        <tr>
                                            <th className="p-4">Issue</th>
                                            <th className="p-4">Priority</th>
                                            <th className="p-4">Reported</th>
                                            <th className="p-4">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {bugs.length > 0 ? bugs.map(bug => (
                                            <BugRow key={bug._id} bug={bug} />
                                        )) : (
                                            <tr><td colSpan="4" className="p-6 text-center text-slate-500 italic">No bug reports found.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'faq' && (
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase text-xs">App Support FAQ Manager</h3>
                                        <p className="text-slate-500 text-sm">Manage entries for the Help & Support section of both App & Web.</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <select
                                            className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none"
                                            value={editingLegal?.type === 'faq' ? editingLegal.language : ''}
                                            onChange={(e) => loadFaq(e.target.value)}
                                        >
                                            <option value="" disabled>Select Language...</option>
                                            <option value="en">English (EN)</option>
                                            <option value="hi">Hindi (HI)</option>
                                        </select>
                                    </div>
                                </div>

                                {!editingLegal ? (
                                    <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                        <p className="text-slate-400 font-bold">Select a language to manage the FAQ items.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Add New FAQ Item Form */}
                                        <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 mb-8">
                                            <h4 className="font-black text-emerald-800 text-xs uppercase tracking-widest mb-4">Add New FAQ Entry</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <input
                                                    type="text"
                                                    placeholder="Question"
                                                    className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full outline-none focus:ring-2 focus:ring-emerald-500"
                                                    value={newFaqItem.question}
                                                    onChange={e => setNewFaqItem({ ...newFaqItem, question: e.target.value })}
                                                />
                                                <div className="flex gap-2">
                                                    <select
                                                        className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full outline-none focus:ring-2 focus:ring-emerald-500"
                                                        value={newFaqItem.icon}
                                                        onChange={e => setNewFaqItem({ ...newFaqItem, icon: e.target.value })}
                                                    >
                                                        <option value="Sprout">Sprout (Farming)</option>
                                                        <option value="HelpCircle">Question Mark</option>
                                                        <option value="Shield">Shield (Security)</option>
                                                        <option value="Zap">Lightning (Action)</option>
                                                        <option value="MessageCircle">Message</option>
                                                    </select>
                                                    <input
                                                        type="color"
                                                        className="w-16 h-12 p-1 bg-white border border-slate-200 rounded-xl cursor-pointer"
                                                        value={newFaqItem.color}
                                                        onChange={e => setNewFaqItem({ ...newFaqItem, color: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <textarea
                                                placeholder="Detailed Answer"
                                                className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full h-24 outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                                                value={newFaqItem.answer}
                                                onChange={e => setNewFaqItem({ ...newFaqItem, answer: e.target.value })}
                                            />
                                            <button
                                                onClick={() => {
                                                    if (!newFaqItem.question || !newFaqItem.answer) return showToast('Fill all fields', 'warning');
                                                    if (editingFaqIdx !== null) {
                                                        const updated = [...faqItems];
                                                        updated[editingFaqIdx] = newFaqItem;
                                                        setFaqItems(updated);
                                                        setEditingFaqIdx(null);
                                                        showToast('Item updated', 'success');
                                                    } else {
                                                        setFaqItems([...faqItems, newFaqItem]);
                                                        showToast('Item added to list (Unsaved)', 'info');
                                                    }
                                                    setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
                                                }}
                                                className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-black shadow-lg shadow-emerald-200 hover:scale-105 transition-transform"
                                            >
                                                {editingFaqIdx !== null ? 'Update Item' : 'Add to List'}
                                            </button>
                                            {editingFaqIdx !== null && (
                                                <button
                                                    onClick={() => {
                                                        setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
                                                        setEditingFaqIdx(null);
                                                    }}
                                                    className="px-6 py-3 border border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-all"
                                                >
                                                    Cancel Edit
                                                </button>
                                            )}
                                        </div>

                                        {/* FAQ Items List */}
                                        <div className="grid grid-cols-1 gap-4">
                                            {faqItems.map((item, idx) => (
                                                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center gap-6 group hover:border-emerald-200 transition-all shadow-sm">
                                                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                                                        <HelpCircle size={24} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h5 className="font-bold text-slate-800 truncate">{item.question}</h5>
                                                        <p className="text-slate-500 text-xs line-clamp-1">{item.answer}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setNewFaqItem(item);
                                                                setEditingFaqIdx(idx);
                                                                window.scrollTo({ top: 300, behavior: 'smooth' });
                                                            }}
                                                            className="p-3 text-slate-300 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => setFaqItems(faqItems.filter((_, i) => i !== idx))}
                                                            className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Action Footer */}
                                        <div className="pt-8 border-t border-slate-100 flex justify-end gap-4">
                                            <button
                                                onClick={async () => {
                                                    try {
                                                        await adminService.updateLegalContent({
                                                            type: 'faq',
                                                            title: editingLegal.title,
                                                            language: editingLegal.language,
                                                            content: { faqs: faqItems },
                                                            version: (parseFloat(editingLegal.version) + 0.1).toFixed(1)
                                                        });
                                                        showToast('FAQ Cloud Instance Updated!', 'success');
                                                        refreshData();
                                                    } catch (err) {
                                                        showToast('Update failed', 'error');
                                                    }
                                                }}
                                                className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-emerald-900/10 hover:scale-105 transition-transform"
                                            >
                                                Sync FAQ to Cloud
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'legal' && (
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase text-xs">Legal & Transparency Hub</h3>
                                        <p className="text-slate-500 text-sm">Manage dynamic policies across Web & Mobile platforms from a single cloud instance.</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-200">Cloud Sync Active</span>
                                    </div>
                                </div>

                                {editingLegal && (
                                    <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 shadow-xl mb-12 animate-fade-in">
                                        <div className="flex justify-between items-center mb-8">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="text-slate-900 font-black text-xl">Policy Dashboard: {editingLegal.title}</h4>
                                                    <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">TYPE: {editingLegal.type}</span>
                                                </div>
                                                <p className="text-slate-500 text-sm">Manage policy sections and items without touching raw code.</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={() => setIsJsonMode(!isJsonMode)}
                                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isJsonMode ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                                >
                                                    {isJsonMode ? 'Switch to Visual Editor' : 'Switch to JSON Mode'}
                                                </button>
                                                <button onClick={() => setEditingLegal(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                                    <X size={24} />
                                                </button>
                                            </div>
                                        </div>

                                        {isJsonMode ? (
                                            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                                                <textarea
                                                    className="w-full h-[400px] bg-slate-950 text-emerald-400 font-mono text-sm p-6 rounded-xl border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                                                    value={legalJsonInput}
                                                    onChange={(e) => setLegalJsonInput(e.target.value)}
                                                    spellCheck={false}
                                                />
                                            </div>
                                        ) : (
                                            <div className="space-y-8">
                                                {/* FAQ Structured Editor */}
                                                {editingLegal.type === 'faq' && (
                                                    <div className="space-y-6">
                                                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                            <h5 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                                <Plus size={18} className="text-emerald-500" /> {editingFaqIdx !== null ? 'Edit FAQ Item' : 'Add New FAQ Item'}
                                                            </h5>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Question"
                                                                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full outline-none focus:ring-2 focus:ring-emerald-500"
                                                                    value={newFaqItem.question}
                                                                    onChange={e => setNewFaqItem({ ...newFaqItem, question: e.target.value })}
                                                                />
                                                                <div className="flex gap-2">
                                                                    <select
                                                                        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full outline-none focus:ring-2 focus:ring-emerald-500"
                                                                        value={newFaqItem.icon}
                                                                        onChange={e => setNewFaqItem({ ...newFaqItem, icon: e.target.value })}
                                                                    >
                                                                        <option value="HelpCircle">Question Mark</option>
                                                                        <option value="Sprout">Sprout</option>
                                                                        <option value="Shield">Shield</option>
                                                                        <option value="Zap">Lightning</option>
                                                                        <option value="MessageCircle">Message</option>
                                                                    </select>
                                                                    <input
                                                                        type="color"
                                                                        className="w-16 h-12 p-1 bg-white border border-slate-200 rounded-xl cursor-pointer"
                                                                        value={newFaqItem.color}
                                                                        onChange={e => setNewFaqItem({ ...newFaqItem, color: e.target.value })}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <textarea
                                                                placeholder="Detailed Answer"
                                                                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full h-24 outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                                                                value={newFaqItem.answer}
                                                                onChange={e => setNewFaqItem({ ...newFaqItem, answer: e.target.value })}
                                                            />
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => {
                                                                        if (!newFaqItem.question || !newFaqItem.answer) return showToast('Fill all fields', 'warning');
                                                                        if (editingFaqIdx !== null) {
                                                                            const updated = [...faqItems];
                                                                            updated[editingFaqIdx] = newFaqItem;
                                                                            setFaqItems(updated);
                                                                            setEditingFaqIdx(null);
                                                                        } else {
                                                                            setFaqItems([...faqItems, newFaqItem]);
                                                                        }
                                                                        setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' });
                                                                    }}
                                                                    className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm"
                                                                >
                                                                    {editingFaqIdx !== null ? 'Update Item' : 'Add to List'}
                                                                </button>
                                                                {editingFaqIdx !== null && (
                                                                    <button onClick={() => { setEditingFaqIdx(null); setNewFaqItem({ question: '', answer: '', icon: 'HelpCircle', color: '#10B981' }); }} className="text-slate-500 font-bold px-4">Cancel</button>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-1 gap-3">
                                                            {faqItems.map((item, idx) => (
                                                                <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4 group hover:border-emerald-300 transition-all">
                                                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                                                                        <HelpCircle size={20} />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <h5 className="font-bold text-slate-800 truncate text-sm">{item.question}</h5>
                                                                        <p className="text-slate-500 text-[10px] line-clamp-1">{item.answer}</p>
                                                                    </div>
                                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={() => { setNewFaqItem(item); setEditingFaqIdx(idx); }} className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg"><Edit size={16} /></button>
                                                                        <button onClick={() => setFaqItems(faqItems.filter((_, i) => i !== idx))} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Section-based Editor (Privacy, Terms, etc.) */}
                                                {editingLegal.type !== 'faq' && (
                                                    <div className="space-y-8">
                                                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Introduction Paragraph</label>
                                                            <textarea
                                                                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full h-24 outline-none focus:ring-2 focus:ring-emerald-500"
                                                                value={legalIntroduction}
                                                                onChange={e => setLegalIntroduction(e.target.value)}
                                                                placeholder="Introduction text for the policy..."
                                                            />
                                                        </div>

                                                        <div className="space-y-4">
                                                            <div className="flex justify-between items-center">
                                                                <h5 className="font-black text-slate-900 text-sm uppercase tracking-widest">Policy Sections</h5>
                                                                <button
                                                                    onClick={() => {
                                                                        setEditingSectionIdx(null);
                                                                        setNewSection({ title: '', body: '', subsections: [], list: [] });
                                                                    }}
                                                                    className="flex items-center gap-2 text-emerald-600 font-bold text-xs hover:underline"
                                                                >
                                                                    <Plus size={14} /> Add New Section
                                                                </button>
                                                            </div>

                                                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
                                                                <h6 className="font-bold text-slate-800 mb-4 text-xs uppercase">{editingSectionIdx !== null ? 'Edit Section' : 'Add New Section'}</h6>
                                                                <input
                                                                    type="text"
                                                                    placeholder="Section Title (e.g. Data Collection)"
                                                                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full mb-4 outline-none focus:ring-2 focus:ring-emerald-500"
                                                                    value={newSection.title}
                                                                    onChange={e => setNewSection({ ...newSection, title: e.target.value })}
                                                                />
                                                                <textarea
                                                                    placeholder="Section Body Content..."
                                                                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 w-full h-32 outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                                                                    value={newSection.body}
                                                                    onChange={e => setNewSection({ ...newSection, body: e.target.value })}
                                                                />
                                                                <div className="flex gap-2">
                                                                    <button
                                                                        onClick={() => {
                                                                            if (!newSection.title) return showToast('Title required', 'warning');
                                                                            if (editingSectionIdx !== null) {
                                                                                const updated = [...legalSections];
                                                                                updated[editingSectionIdx] = newSection;
                                                                                setLegalSections(updated);
                                                                                setEditingSectionIdx(null);
                                                                            } else {
                                                                                setLegalSections([...legalSections, newSection]);
                                                                            }
                                                                            setNewSection({ title: '', body: '', subsections: [], list: [] });
                                                                        }}
                                                                        className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm"
                                                                    >
                                                                        {editingSectionIdx !== null ? 'Update Section' : 'Add Section to Policy'}
                                                                    </button>
                                                                    {editingSectionIdx !== null && (
                                                                        <button onClick={() => { setEditingSectionIdx(null); setNewSection({ title: '', body: '', subsections: [], list: [] }); }} className="text-slate-500 font-bold px-4 text-sm">Cancel</button>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="space-y-3">
                                                                {legalSections.map((section, idx) => (
                                                                    <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 flex justify-between items-start group hover:border-emerald-300 transition-all">
                                                                        <div className="flex-1">
                                                                            <h6 className="font-bold text-slate-800 mb-1">{section.title}</h6>
                                                                            <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{section.body}</p>
                                                                        </div>
                                                                        <div className="flex gap-1 ml-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                            <button onClick={() => { setNewSection(section); setEditingSectionIdx(idx); }} className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg"><Edit size={16} /></button>
                                                                            <button onClick={() => setLegalSections(legalSections.filter((_, i) => i !== idx))} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex justify-end gap-3 mt-12 pt-8 border-t border-slate-200">
                                            <button
                                                onClick={() => setEditingLegal(null)}
                                                className="px-6 py-3 bg-white text-slate-500 hover:bg-slate-100 rounded-xl font-bold border border-slate-200 transition-all"
                                            >
                                                Discard Changes
                                            </button>
                                            <button
                                                onClick={handleSaveLegal}
                                                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/10 transition-all flex items-center gap-2 text-sm"
                                            >
                                                <UploadCloud size={16} />
                                                Sync FAQ to Cloud
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {legalContents.map((doc) => (
                                        <div key={doc.type} className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-emerald-500 transition-all group relative overflow-hidden">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-12 h-12 bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 rounded-2xl flex items-center justify-center transition-colors">
                                                    <Shield size={24} />
                                                </div>
                                                <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded">v{doc.version}</span>
                                            </div>
                                            <h4 className="font-bold text-slate-900 mb-1">{doc.title}</h4>
                                            <p className="text-xs text-slate-500 mb-6 truncate">Type: {doc.type}</p>
                                            <button
                                                onClick={() => handleEditLegal(doc.type)}
                                                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                                            >
                                                Edit Policy
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'deletion-requests' && (
                            <div className="p-6">
                                <div className="mb-6">
                                    <h3 className="text-xl font-black text-slate-900 mb-2">Account Deletion Requests</h3>
                                    <p className="text-slate-500 text-sm font-medium">As per Play Store and Privacy policies, process these requests and verify identities before permanent wipe.</p>
                                </div>

                                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black border-b border-slate-100">
                                            <tr>
                                                <th className="p-4">User Details</th>
                                                <th className="p-4">Reason</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {deletionRequests.length > 0 ? deletionRequests.map(req => (
                                                <tr key={req._id}>
                                                    <td className="p-4">
                                                        <div className="font-bold text-slate-900 text-sm">{req.userId?.name || 'Unknown User'}</div>
                                                        <div className="text-[10px] text-slate-400 font-mono italic">{req.email}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="bg-amber-50 p-2 rounded-lg text-[11px] text-amber-900 border border-amber-100 line-clamp-2 max-w-xs">
                                                            {req.reason}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                            req.status === 'processed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                                            }`}>
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        {req.status === 'pending' && (
                                                            <button
                                                                onClick={async () => {
                                                                    if (confirm('Verify and process deletion?')) {
                                                                        await adminService.updateDeletionRequestStatus(req._id, 'processed');
                                                                        refreshData();
                                                                        showToast('Request processed', 'success');
                                                                    }
                                                                }}
                                                                className="text-[10px] font-black uppercase tracking-widest bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                                                            >
                                                                Process
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr><td colSpan="4" className="p-8 text-center text-slate-400 italic text-sm">No removal requests found</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'ai' && (
                            <div className="p-6">
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900"><Database size={20} className="text-blue-500" /> Dataset Management</h3>
                                        <p className="text-slate-500 text-sm mb-4">Upload new CSV datasets to improve model accuracy. Ensure compliance with data standards.</p>
                                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all cursor-pointer bg-slate-50">
                                            <UploadCloud size={40} className="mb-2" />
                                            <span className="font-bold">Click to Upload CSV</span>
                                        </div>
                                        {/* Dataset List */}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900"><Activity size={20} className="text-purple-500" /> AI Model Control</h3>
                                        <p className="text-slate-500 text-sm mb-4">Trigger retraining processes or rollback to previous model versions.</p>
                                        <button onClick={handleRetrain} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all w-full justify-center shadow-lg shadow-emerald-200">
                                            <Play size={16} /> Retrain Model
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'system' && (
                            <div className="p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                        <h3 className="text-lg font-black mb-4 text-slate-900 uppercase tracking-tight text-xs">Regional Productivity (Tons/Ha)</h3>
                                        <RegionalProductivityChart />
                                    </div>
                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                        <h3 className="text-lg font-black mb-4 text-slate-900 uppercase tracking-tight text-xs">Large-Scale Agricultural Trends</h3>
                                        <AgriculturalTrendsChart />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                                    <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50"></div>
                                        <div className="flex justify-between items-center mb-6 relative z-10">
                                            <h3 className="text-slate-900 font-black text-lg">AI Model Performance Metrics</h3>
                                            <div className="flex gap-2">
                                                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-200">v2.1 Stable</span>
                                            </div>
                                        </div>
                                        <div className="relative z-10">
                                            <ModelPerformanceChart />
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                            <h4 className="text-slate-500 font-bold text-xs uppercase mb-4">Model Health</h4>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium">Uptime</span>
                                                    <span className="text-emerald-600 font-black">99.98%</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium">Latency</span>
                                                    <span className="text-emerald-500 font-black">84ms</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium">Error Rate</span>
                                                    <span className="text-rose-600 font-black">0.02%</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-emerald-600 p-6 rounded-2xl shadow-lg shadow-emerald-900/10 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -mr-8 -mt-8"></div>
                                            <h4 className="text-white font-bold text-xs uppercase mb-2 opacity-80">Insights ROI</h4>
                                            <div className="text-3xl font-black text-white mb-1">+24.5%</div>
                                            <p className="text-emerald-50 text-[10px] font-medium leading-relaxed">Average yield improvement across monitored farms using KrishYantra AI.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-8">
                                    <div>
                                        <h3 className="text-lg font-black mb-4 text-slate-900 uppercase tracking-tight text-xs">Application Requests Activity</h3>
                                        <div className="bg-slate-50 p-6 rounded-2xl h-80 flex items-center justify-center border border-slate-200 shadow-sm">
                                            <ApplicationsChart />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 border-t border-slate-200 pt-8">
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900"><Settings size={20} className="text-indigo-600" /> Chatbot Configuration</h3>
                                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 max-w-md">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                                                <MessageSquare size={24} className="text-indigo-600" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-900">Daily Chat Rate Limit</h4>
                                                <p className="text-xs text-slate-500">Maximum queries allowed per user every 24 hours.</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                value={chatLimit}
                                                onChange={(e) => setChatLimit(e.target.value)}
                                                className="bg-white border border-slate-300 rounded px-3 py-2 text-slate-900 w-full focus:ring-2 focus:ring-indigo-500 outline-none"
                                                min="0"
                                            />
                                            <button onClick={handleUpdateSettings} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded font-bold transition-colors shadow-sm">
                                                Update
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </Skeleton>
            </div>
        </div>
    );
};

export default AdminDashboard;
