import { useState, useEffect } from 'react';
import { Upload, CheckCircle, Clock, AlertCircle, X, ShieldCheck } from 'lucide-react';
import agronomistService from '../services/agronomistService';
import useAuth from '../../auth/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';

const JoinAgronomistModal = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        qualification: '',
        experience: '',
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [status, setStatus] = useState(null); // 'idle', 'pending', 'approved', 'rejected'

    useEffect(() => {
        if (isOpen) {
            checkStatus();
        }
    }, [isOpen]);

    const checkStatus = async () => {
        try {
            const res = await agronomistService.getVerificationStatus();
            if (res.data.data) {
                setStatus(res.data.data.verificationStatus);
            } else {
                setStatus('idle');
            }
        } catch (err) {
            setStatus('idle');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!file) {
            setError("Please upload a proof document");
            return;
        }

        const data = new FormData();
        data.append('qualification', formData.qualification);
        data.append('experience', formData.experience);
        data.append('proofDocument', file);

        setLoading(true);
        try {
            await agronomistService.submitApplication(data);
            setSuccess(true);
            setStatus('pending');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            >
                <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden relative my-4 max-h-[90vh] flex flex-col">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full hover:bg-slate-200 z-10"
                    >
                        <X size={20} className="text-slate-600" />
                    </button>

                    <div className="bg-emerald-600 p-4 text-white shrink-0">
                        <div className="flex items-center gap-3 mb-1">
                            <ShieldCheck size={28} className="text-emerald-200" />
                            <h2 className="text-xl font-bold">Join as Agronomist</h2>
                        </div>
                        <p className="text-emerald-100 text-sm">Upgrade your account to access Agronomist features.</p>
                    </div>

                    <div className="p-6 overflow-y-auto">
                        {status === 'pending' || success ? (
                            <div className="text-center py-10">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-20 h-20 bg-yellow-100 text-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6"
                                >
                                    <Clock size={40} />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-2">Application Pending</h3>
                                <p className="text-slate-500 max-w-sm mx-auto">
                                    Your application has been submitted and is currently under review. Once approved, you will be able to switch roles upon login.
                                </p>
                            </div>
                        ) : status === 'approved' ? (
                            <div className="text-center py-10">
                                <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle size={40} />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-2">Verified Agronomist</h3>
                                <p className="text-slate-500">
                                    You are a verified Agronomist. Please log out and back in to access your dashboard.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {error && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm">
                                        <AlertCircle size={16} /> {error}
                                    </div>
                                )}

                                <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700 mb-4">
                                    Using account: <span className="font-bold">{user?.email}</span>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Qualification</label>
                                        <input
                                            type="text"
                                            name="qualification"
                                            value={formData.qualification}
                                            onChange={handleChange}
                                            required
                                            placeholder="e.g. BSc Agriculture"
                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Experience (Years)</label>
                                        <input
                                            type="text"
                                            name="experience"
                                            value={formData.experience}
                                            onChange={handleChange}
                                            required
                                            placeholder="e.g. 5 Years"
                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">Proof Document (ID/Certificate)</label>
                                    <div className="mt-1 flex justify-center px-6 py-4 border-2 border-slate-300 border-dashed rounded-lg hover:bg-slate-50 transition-colors cursor-pointer relative">
                                        <div className="space-y-1 text-center">
                                            <Upload className="mx-auto h-8 w-8 text-slate-400" />
                                            <div className="flex text-xs text-slate-600 justify-center">
                                                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-emerald-600 hover:text-emerald-500 focus-within:outline-none">
                                                    <span>Upload a file</span>
                                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />
                                                </label>
                                            </div>
                                            <p className="text-[10px] text-slate-500">PNG, JPG, PDF up to 5MB</p>
                                            {file && <p className="text-emerald-600 font-semibold mt-1 text-xs">{file.name}</p>}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 transition-all flex justify-center items-center gap-2 text-sm"
                                >
                                    {loading ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default JoinAgronomistModal;
