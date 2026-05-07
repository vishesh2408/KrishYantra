import React, { useState, useCallback, useEffect, useContext } from 'react';
import useAuth from '../features/auth/hooks/useAuth';
import { User, Mail, Shield, Camera, Save, Loader2, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import { AuthContext } from '../features/auth/context/AuthContext';

const Profile = () => {
    const { user } = useAuth();
    const { updateProfile } = useContext(AuthContext);
    const { showToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [profileImage, setProfileImage] = useState(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: 'Not set',
        location: 'Delhi, India',
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || 'Not set',
                location: user.location || 'Delhi, India',
            });
            if (user.photo && user.photo !== 'no-photo.jpg') {
                setProfileImage(user.photo);
            } else {
                setProfileImage(null);
            }
        }
    }, [user]);

    const handleImageUpload = useCallback((e) => {
        if (!isEditing) return; // Prevent upload if not editing

        const file = e.target.files[0];
        if (file) {
            // Validate size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showToast("Image size must be less than 5MB", 'error');
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    }, [isEditing, showToast]);

    const removeImage = () => {
        if (!isEditing) return;
        setProfileImage(null);
        showToast("Profile picture removed", 'info');
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await updateProfile({
                name: formData.name,
                photo: profileImage || 'no-photo.jpg' // Send default if null
            });

            if (res.success) {
                showToast("Profile Updated Successfully!", 'success');
                setIsEditing(false);
            } else {
                showToast(res.error || "Update failed", 'error');
            }
        } catch (err) {
            showToast("An error occurred while saving", 'error');
        } finally {
            setSaving(false);
        }
    };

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
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-full border-4 border-white bg-slate-100 shadow-xl overflow-hidden flex items-center justify-center relative">
                                    {profileImage ? (
                                        <img 
                                            src={profileImage} 
                                            alt="Profile" 
                                            referrerPolicy="no-referrer"
                                            crossOrigin="anonymous"
                                            className="w-full h-full object-cover" 
                                        />
                                    ) : (
                                        <span className="text-4xl font-bold text-slate-400 capitalize">
                                            {user.name ? user.name.charAt(0) : '?'}
                                        </span>
                                    )}

                                    {/* Overlay when editing */}
                                    {isEditing && (
                                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Camera className="text-white" size={32} />
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons for Image */}
                                <AnimatePresence>
                                    {isEditing && (
                                        <motion.div 
                                            initial={{ opacity: 0, scale: 0.5 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.5 }}
                                            className="absolute bottom-0 right-0 flex gap-2"
                                        >
                                            {profileImage && (
                                                <button
                                                    onClick={removeImage}
                                                    title="Remove Image"
                                                    className="p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all hover:scale-110 active:scale-95"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                            <label 
                                                title="Change Image"
                                                className="p-2 bg-slate-900 text-white rounded-full cursor-pointer hover:bg-emerald-600 transition-all shadow-lg hover:scale-110 active:scale-95"
                                            >
                                                <Camera size={16} />
                                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                            </label>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            
                            <h1 className="mt-4 text-2xl font-bold text-slate-800">{formData.name || user.name}</h1>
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
                                        disabled={!isEditing || saving}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className={`bg-transparent w-full font-medium text-slate-700 outline-none transition-all ${isEditing ? 'border-b border-emerald-500' : ''}`}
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
                                        onClick={() => {
                                            setIsEditing(false);
                                            // Reset image if cancelled
                                            setProfileImage(user.photo && user.photo !== 'no-photo.jpg' ? user.photo : null);
                                            setFormData({
                                                ...formData,
                                                name: user.name || ''
                                            });
                                        }}
                                        disabled={saving}
                                        className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-all disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center gap-2 disabled:opacity-70"
                                    >
                                        {saving ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" /> Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={18} /> Save Changes
                                            </>
                                        )}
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
