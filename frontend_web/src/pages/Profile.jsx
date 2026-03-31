import React, { useState, useCallback } from 'react';
import useAuth from '../features/auth/hooks/useAuth';
import { User, Mail, Shield, Camera, Save } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const Profile = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [profileImage, setProfileImage] = useState(null);

    // Placeholder data
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: 'Not set',
        location: 'Delhi, India',
    });

    const handleImageUpload = useCallback((e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const handleSave = useCallback(() => {
        setIsEditing(false);
        showToast("Profile Updated Successfully!", 'success');
    }, [showToast]);

    if (!user) return <div className="min-h-screen pt-24 text-center">Loading Profile...</div>;

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-xl overflow-hidden"
                >
                    {/* Header / Cover */}
                    <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-600 relative"></div>

                    <div className="px-8 pb-8">
                        {/* Profile Picture Section */}
                        <div className="relative -mt-16 mb-6 flex flex-col items-center">
                            <div className="relative">
                                <div className="w-32 h-32 rounded-full border-4 border-white bg-slate-100 shadow-lg overflow-hidden flex items-center justify-center">
                                    {profileImage ? (
                                        <img src={profileImage} alt="Profile" className="w-full h-full object-cover" loading="lazy" />
                                    ) : (
                                        <span className="text-4xl font-bold text-slate-400 capitalize">
                                            {user.name ? user.name.charAt(0) : '?'}
                                        </span>
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 p-2 bg-slate-900 text-white rounded-full cursor-pointer hover:bg-emerald-600 transition-colors shadow-md">
                                    <Camera size={18} />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </label>
                            </div>
                            <h1 className="mt-4 text-2xl font-bold text-slate-800">{user.name}</h1>
                            <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                                <Shield size={14} className="text-emerald-500" />
                                <span className="capitalize">{user.role || 'User'} Account</span>
                            </div>
                        </div>

                        {/* Details Form */}
                        <div className="grid gap-6 md:grid-cols-2 mt-8">
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                                <div className="flex items-center gap-3">
                                    <User size={18} className="text-emerald-500" />
                                    <input
                                        type="text"
                                        value={formData.name}
                                        disabled={!isEditing}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className={`bg-transparent w-full font-medium text-slate-700 outline-none ${isEditing ? 'border-b border-emerald-500' : ''}`}
                                    />
                                </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                                <div className="flex items-center gap-3">
                                    <Mail size={18} className="text-emerald-500" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        disabled={true}
                                        className="bg-transparent w-full font-medium text-slate-500 outline-none cursor-not-allowed"
                                        readOnly
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-8 flex justify-end gap-4">
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all"
                                >
                                    Edit Profile
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center gap-2"
                                    >
                                        <Save size={18} /> Save Changes
                                    </button>
                                </>
                            )}
                        </div>

                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
