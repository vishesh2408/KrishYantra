import { useState, useEffect, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, MapPin, Maximize2, Sprout, Info,
    Trash2, Edit2, Loader2, Landmark,
    Navigation, CheckCircle2, AlertCircle
} from 'lucide-react';
import plotService from '../services/plotService';
import { useToast } from '../context/ToastContext';
import { usePlotContext } from '../context/PlotContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useLanguage } from '../context/LanguageContext';

const MyPlots = () => {
    const { plots, loading, refreshPlots } = usePlotContext();
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingPlot, setEditingPlot] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { showToast } = useToast();
    const { translations } = useLanguage();
    const t = translations?.plots || {};
    const common = translations?.forms?.common || {};

    const [formData, setFormData] = useState({
        name: '',
        area: '',
        location: '',
        soilType: 'Unknown',
        primaryCrop: '',
        description: ''
    });

    const soilTypes = Object.keys(t.soilTypes || {});

    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const resetForm = useCallback(() => {
        setFormData({
            name: '',
            area: '',
            location: '',
            soilType: 'Unknown',
            primaryCrop: '',
            description: ''
        });
        setEditingPlot(null);
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingPlot) {
                await plotService.updatePlot(editingPlot._id, formData);
                showToast(t.alerts?.updated || 'Plot updated successfully', 'success');
            } else {
                await plotService.createPlot(formData);
                showToast(t.alerts?.created || 'New plot added successfully', 'success');
            }
            setShowAddModal(false);
            resetForm();
            refreshPlots();
        } catch (err) {
            showToast(err.response?.data?.error || t.alerts?.failed || 'Operation failed', 'error');
        } finally {
            setIsSubmitting(false);
        }
    }, [editingPlot, formData, showToast, resetForm, refreshPlots]);

    const handleEdit = useCallback((plot) => {
        setEditingPlot(plot);
        setFormData({
            name: plot.name,
            area: plot.area,
            location: plot.location,
            soilType: plot.soilType || 'Unknown',
            primaryCrop: plot.primaryCrop || '',
            description: plot.description || ''
        });
        setShowAddModal(true);
    }, []);

    const handleDelete = useCallback(async (id) => {
        if (!window.confirm(t.alerts?.deleteConfirm || 'Are you sure you want to delete this plot?')) return;
        try {
            await plotService.deletePlot(id);
            showToast(t.alerts?.deleted || 'Plot deleted', 'success');
            refreshPlots();
        } catch (err) {
            showToast(t.alerts?.failed || 'Delete failed', 'error');
        }
    }, [refreshPlots, showToast, t.alerts]);

    return (
        <div className="min-h-screen bg-slate-50 pt-20 pb-10 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">
                            {t.title} <span className="text-emerald-600">{t.titleAccent}</span>
                        </h1>
                        <p className="text-slate-500 font-medium text-sm">{t.subtitle}</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => { resetForm(); setShowAddModal(true); }}
                        className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 text-sm"
                    >
                        <Plus size={18} />
                        {t.modal?.register || "Add New Plot"}
                    </motion.button>
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                            <Landmark className="text-emerald-600" size={20} />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900">{plots.length}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.stats?.total || "Total Plots"}</div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                            <Maximize2 className="text-emerald-600" size={20} />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900">
                                {plots.reduce((acc, p) => acc + Number(p.area), 0).toFixed(1)} <span className="text-xs font-medium text-slate-400">{t.stats?.unit || "HA"}</span>
                            </div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.stats?.area || "Total Area Managed"}</div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                            <Sprout className="text-amber-600" size={20} />
                        </div>
                        <div>
                            <div className="text-xl font-black text-slate-900">
                                {new Set(plots.map(p => p.primaryCrop).filter(c => c)).size}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.stats?.crops || "Crops Diversification"}</div>
                        </div>
                    </div>
                </div>

                {/* Plots Grid */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24">
                        <Loader2 className="text-emerald-600 animate-spin mb-4" size={48} />
                        <p className="text-slate-400 font-bold animate-pulse">{t.empty?.loading || "Loading your fields..."}</p>
                    </div>
                ) : plots.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <MapPin className="text-slate-300" size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2">{t.empty?.title || "No Plots Found"}</h3>
                        <p className="text-slate-500 max-w-md mx-auto mb-8 font-medium">
                            {t.empty?.desc || "Start by adding your first farm plot to begin precision tracking and soil analysis."}
                        </p>
                        <Button onClick={() => setShowAddModal(true)} icon={Plus}>{t.empty?.btn || "Register First Plot"}</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence>
                            {plots.map((plot) => (
                                <motion.div
                                    key={plot._id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="group bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 overflow-hidden relative"
                                >
                                    <div className="h-2 bg-emerald-500 w-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-500 shadow-inner">
                                                <MapPin size={24} />
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEdit(plot)}
                                                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(plot._id)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-emerald-700 transition-colors uppercase tracking-tight">{plot.name}</h3>
                                        <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-4">
                                            <Navigation size={12} className="text-emerald-500" />
                                            {plot.location}
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="bg-slate-50 rounded-2xl p-4">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-1">{t.card?.area || "Area Size"}</div>
                                                <div className="text-lg font-black text-slate-800">{plot.area} <span className="text-xs">{t.stats?.unit || "HA"}</span></div>
                                            </div>
                                            <div className="bg-slate-50 rounded-2xl p-4">
                                                <div className="text-[10px] font-black text-slate-400 uppercase mb-1">{t.card?.soilType || "Soil Type"}</div>
                                                <div className="text-lg font-black text-slate-800">{t.soilTypes?.[plot.soilType?.toLowerCase()] || plot.soilType || t.card?.unknown || "Unknown"}</div>
                                            </div>
                                        </div>

                                        {plot.primaryCrop && (
                                            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest w-fit">
                                                <Sprout size={14} />
                                                {plot.primaryCrop}
                                            </div>
                                        )}

                                        <p className="mt-6 text-slate-500 text-sm line-clamp-2 italic font-medium">"{plot.description || t.card?.noDesc || 'No description provided for this field.'}"</p>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Add/Edit Modal */}
                <AnimatePresence>
                    {showAddModal && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowAddModal(false)}
                                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className="relative bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden"
                            >
                                <div className="p-6 md:p-10">
                                    <div className="flex justify-between items-center mb-6">
                                        <div>
                                            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                                                {editingPlot ? t.modal?.refine : t.modal?.register}
                                            </h2>
                                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest mt-0.5">{t.modal?.systemRegistry}</p>
                                        </div>
                                        <button
                                            onClick={() => setShowAddModal(false)}
                                            className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
                                        >
                                            <Plus size={20} className="rotate-45" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-500 uppercase ml-2 tracking-widest">{t.modal?.labels?.name || "Plot Identification"}</label>
                                                <Input
                                                    name="name"
                                                    placeholder={t.modal?.placeholders?.name || "e.g. North Ridge Field"}
                                                    value={formData.name}
                                                    onChange={handleInputChange}
                                                    required
                                                    icon={Landmark}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-500 uppercase ml-2 tracking-widest">{t.modal?.labels?.area || "Total Area (Hectares)"}</label>
                                                <Input
                                                    name="area"
                                                    type="number"
                                                    step="0.1"
                                                    placeholder={t.modal?.placeholders?.area || "e.g. 5.5"}
                                                    value={formData.area}
                                                    onChange={handleInputChange}
                                                    required
                                                    icon={Maximize2}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase ml-2 tracking-widest">{t.modal?.labels?.location || "Geographical Location"}</label>
                                            <Input
                                                name="location"
                                                placeholder={t.modal?.placeholders?.location || "Village, District or GPS Coordinates"}
                                                value={formData.location}
                                                onChange={handleInputChange}
                                                required
                                                icon={MapPin}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-500 uppercase ml-2 tracking-widest">{t.modal?.labels?.soil || "Soil Composition"}</label>
                                                <div className="relative">
                                                    <select
                                                        name="soilType"
                                                        value={formData.soilType}
                                                        onChange={handleInputChange}
                                                        className="w-full bg-white border-2 border-slate-200 rounded-xl p-3 text-slate-700 font-bold appearance-none focus:border-emerald-500 focus:outline-none transition-all text-sm"
                                                    >
                                                        {soilTypes.map(type => <option key={type} value={type}>{t.soilTypes?.[type] || type}</option>)}
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                        <Info size={18} />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-slate-500 uppercase ml-2 tracking-widest">{t.modal?.labels?.crop || "Main Crop / Variant"}</label>
                                                <Input
                                                    name="primaryCrop"
                                                    placeholder={t.modal?.placeholders?.crop || "e.g. Basmati Rice"}
                                                    value={formData.primaryCrop}
                                                    onChange={handleInputChange}
                                                    icon={Sprout}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-slate-500 uppercase ml-2 tracking-widest">{t.modal?.labels?.notes || "Technical Description / Notes"}</label>
                                            <textarea
                                                name="description"
                                                value={formData.description}
                                                onChange={handleInputChange}
                                                className="w-full bg-white border-2 border-slate-200 rounded-2xl p-3 text-slate-700 font-medium h-24 focus:border-emerald-500 focus:outline-none transition-all resize-none text-sm"
                                                placeholder={t.modal?.placeholders?.notes || "Any specific characteristics..."}
                                            />
                                        </div>

                                        <div className="flex gap-4 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowAddModal(false)}
                                                className="flex-1 py-3 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
                                            >
                                                {t.actions?.abort || "Abort Registry"}
                                            </button>
                                            <Button
                                                type="submit"
                                                isLoading={isSubmitting}
                                                className="flex-[2] py-3 bg-emerald-600 hover:bg-emerald-700 text-xs"
                                            >
                                                {editingPlot ? (t.actions?.commit || "Commit Updates") : (t.actions?.register || "System Registry")}
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default MyPlots;
