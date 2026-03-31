import { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Users, Activity, AlertTriangle, Shield, Trash2, Edit, Save, X, UploadCloud, Database, Play, Bug, MessageSquare, Settings, CheckCircle, Plus } from 'lucide-react';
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
import SkeletonLoader from '../../../components/common/SkeletonLoader';

const StatCard = ({ label, value, icon, color }) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            {icon}
        </div>
        <h3 className="text-slate-500 text-sm font-medium mb-1">{label}</h3>
        <div className={`text-2xl font-bold ${color.replace('text-', 'text-')}`}>{value}</div>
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

const VerifiedQueryRow = ({ query, onDelete }) => (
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
        <td className="p-4 text-xs text-slate-500">
            {query.trendScore}
        </td>
        <td className="p-4">
            <button
                onClick={() => {
                    if (confirm('Delete this verified query?')) onDelete(query._id);
                }}
                className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors"
            >
                <Trash2 size={14} />
            </button>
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
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');
    const [chatLimit, setChatLimit] = useState(2);
    const { showToast } = useToast();

    // New Query Form State
    const [newQuery, setNewQuery] = useState({ question: '', answer: '', category: 'general', trendScore: 50 });
    const [showAddQuery, setShowAddQuery] = useState(false);

    // Disease Cure Form State
    const [showAddCure, setShowAddCure] = useState(false);
    const [newCure, setNewCure] = useState({ diseaseName: '', displayName: '', treatment: '', cropType: 'Rice' });

    const refreshData = useCallback(async () => {
        try {
            const [usersRes, statsRes, appsRes, bugsRes, settingsRes, queriesRes, curesRes] = await Promise.all([
                adminService.getUsers(),
                adminService.getSystemStats(),
                agronomistService.getAllApplications(),
                supportService.getBugs(),
                adminService.getSettings(),
                verifiedQueryService.getQueries(),
                adminService.getDiseaseCures()
            ]);

            setUsers(usersRes.data.data);
            setStats(statsRes.data.data);
            setApplications(appsRes.data.data);
            setBugs(bugsRes.data.data);
            setChatLimit(settingsRes.data.data.chatLimitPer24h);
            setVerifiedQueries(queriesRes.data.data);
            setDiseaseCures(curesRes.data.data);
        } catch (err) {
            console.error("Failed to load admin data", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    useEffect(() => {
        if (location.hash === '#applications') setActiveTab('requests');
        if (location.hash === '#users') setActiveTab('users');
        if (location.hash === '#verified') setActiveTab('verified');
        if (location.hash === '#ai') setActiveTab('ai');
        if (location.hash === '#system') setActiveTab('system');
        if (location.hash === '#bugs') setActiveTab('bugs');
        if (location.hash === '#cures') setActiveTab('cures');
    }, [location.hash]);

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
            const res = await verifiedQueryService.createQuery(newQuery);
            setVerifiedQueries(prev => [res.data.data, ...prev]);
            setNewQuery({ question: '', answer: '', category: 'general', trendScore: 50 });
            setShowAddQuery(false);
            showToast('Verified Query Added!', 'success');
        } catch (err) {
            showToast('Failed to add query', 'error');
        }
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

    if (loading) return (
        <div className="min-h-screen bg-slate-50 pt-24 px-6">
            <div className="max-w-7xl mx-auto">
                <SkeletonLoader count={5} />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
            <Helmet>
                <title>Admin Portal | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
                    <p className="text-slate-500">System overview, user management, and AI control center.</p>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                    <StatCard label="Total Users" value={stats.users} icon={<Users size={32} />} color="text-blue-500" />
                    <StatCard label="Verified Q&A" value={verifiedQueries.length} icon={<CheckCircle size={32} />} color="text-purple-500" />
                    <StatCard label="Disease Cures" value={diseaseCures.length} icon={<Database size={32} />} color="text-emerald-500" />
                    <StatCard label="Pending Requests" value={applications.length} icon={<AlertTriangle size={32} />} color="text-yellow-500" />
                    <StatCard label="System Status" value={stats.systemHealth} icon={<Shield size={32} />} color="text-green-500" />
                </div>

                {/* Tabs */}
                <div className="flex gap-4 border-b border-slate-200 mb-6 overflow-x-auto">
                    {['users', 'verified', 'cures', 'requests', 'bugs', 'system', 'ai'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 text-sm font-bold uppercase tracking-wide border-b-2 transition-colors whitespace-nowrap ${activeTab === tab
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {tab === 'users' ? 'User Management' :
                                tab === 'verified' ? 'Researcher Q&A' :
                                    tab === 'requests' ? 'Agronomist Requests' :
                                        tab === 'bugs' ? 'Bug Reports' :
                                            tab === 'cures' ? 'Disease Knowledge' :
                                                tab === 'ai' ? 'AI & Datasets' :
                                                    'System & Analytics'}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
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
                                    <textarea
                                        placeholder="Verified Answer"
                                        className="bg-white border border-slate-300 rounded p-3 text-slate-900 w-full mb-4 h-24 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        value={newQuery.answer}
                                        onChange={e => setNewQuery({ ...newQuery, answer: e.target.value })}
                                        required
                                    ></textarea>
                                    <div className="flex justify-end gap-2">
                                        <button type="button" onClick={() => setShowAddQuery(false)} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 rounded text-slate-700 font-medium">Cancel</button>
                                        <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white font-bold shadow-sm">Save Query</button>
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
                                            <VerifiedQueryRow key={q._id} query={q} onDelete={handleQueryDelete} />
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
                                <div className="lg:col-span-2 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-white font-black text-lg">AI Model Performance Metrics</h3>
                                        <div className="flex gap-2">
                                            <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">v2.1 Stable</span>
                                        </div>
                                    </div>
                                    <ModelPerformanceChart />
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
                                                <span className="text-blue-600 font-black">84ms</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-medium">Error Rate</span>
                                                <span className="text-rose-600 font-black">0.02%</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg shadow-indigo-200">
                                        <h4 className="text-white font-bold text-xs uppercase mb-2 opacity-80">Insights ROI</h4>
                                        <div className="text-3xl font-black text-white mb-1">+24.5%</div>
                                        <p className="text-indigo-100 text-[10px] font-medium leading-relaxed">Average yield improvement across monitored farms using KrishYantra AI.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div>
                                    <h3 className="text-lg font-bold mb-4 text-slate-900">Application Requests Activity</h3>
                                    <div className="bg-slate-50 p-4 rounded-lg h-64 flex items-center justify-center border border-slate-200">
                                        <ApplicationsChart />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold mb-4 text-slate-900 text-xs uppercase tracking-widest">Live System Logs</h3>
                                    <div className="bg-slate-900 p-4 rounded-lg h-64 overflow-y-auto font-mono text-xs text-green-400 border border-slate-800">
                                        <p>[SYSTEM] {new Date().toISOString()} - Model retrained successfully (id: c_adv_2_1)</p>
                                        <p>[DB] Connected to MongoDB Cluster (KrishMain)</p>
                                        <p>[AI] Verified Query Redis Cache Initialized (hit_rate: 94.2%)</p>
                                        <p>[API] GET /api/admin/detailed-analytics - 200 OK</p>
                                        <p>[MONITOR] Memory Usage: 42% | CPU: 18%</p>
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
            </div>
        </div>
    );
};

export default AdminDashboard;
