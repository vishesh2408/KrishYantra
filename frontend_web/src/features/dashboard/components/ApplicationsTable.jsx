import { FileText, User, Check, X } from 'lucide-react';

const ApplicationsTable = ({ applications, handleAction, loading }) => {
    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading...</div>;
    }

    if (applications.length === 0) {
        // This is handled by parent usually, but good to have fallback style
        return <div className="p-8 text-center text-slate-500">No pending applications found.</div>;
    }

    return (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4">Applicant</th>
                        <th className="px-6 py-4">Qualifications</th>
                        <th className="px-6 py-4">Experience</th>
                        <th className="px-6 py-4">Proof</th>
                        <th className="px-6 py-4">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {applications.map((app) => (
                        <tr key={app._id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                                        <User size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{app.fullName}</p>
                                        <p className="text-sm text-slate-500">{app.email}</p>
                                        <p className="text-xs text-slate-400">{app.mobile}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700">{app.qualification}</td>
                            <td className="px-6 py-4 text-slate-700">{app.experience}</td>
                            <td className="px-6 py-4">
                                <a
                                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/${app.proofDocument}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                                >
                                    <FileText size={16} /> View Doc
                                </a>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleAction(app._id, 'approved')}
                                        className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-colors"
                                        title="Approve"
                                    >
                                        <Check size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleAction(app._id, 'rejected')}
                                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
                                        title="Reject"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ApplicationsTable;
