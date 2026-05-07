import { useState, useEffect, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, MapPin, Maximize2, Sprout, Info,
    Trash2, Edit2, Loader2, Landmark,
    Navigation, CheckCircle2, AlertCircle,
    Leaf, TrendingUp, Zap, Camera, Upload, X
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
    const cropT = translations?.forms?.crop || {};
    const yieldT = translations?.forms?.yield || {};
    const fertT = translations?.forms?.fertilizer || {};

    const [formData, setFormData] = useState({
        name: '',
        area: '',
        location: '',
        soilType: 'Unknown',
        primaryCrop: '',
        description: '',
        crop: { nitrogen: '', phosphorus: '', potassium: '', ph: '', temperature: '', humidity: '', rainfall: '' },
        yield: { state: '', district: '', season: '', year: new Date().getFullYear().toString(), area: '', crop: '' },
        fertilizer: { nitrogen: '', phosphorus: '', potassium: '', phLevel: '', temperature: '', humidity: '', rainfall: '', moisture: '' },
        disease: { image: '' }
    });

    const [activeTab, setActiveTab] = useState('basic');
    const [isQuickEdit, setIsQuickEdit] = useState(false);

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
            description: '',
            crop: { nitrogen: '', phosphorus: '', potassium: '', ph: '', temperature: '', humidity: '', rainfall: '' },
            yield: { state: '', district: '', season: '', year: new Date().getFullYear().toString(), area: '', crop: '' },
            fertilizer: { nitrogen: '', phosphorus: '', potassium: '', phLevel: '', temperature: '', humidity: '', rainfall: '', moisture: '' },
            disease: { image: '' }
        });
        setEditingPlot(null);
        setActiveTab('basic');
        setIsQuickEdit(false);
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Clean up empty strings for numeric fields and normalize soilType
        const cleanData = {
            ...formData,
            area: formData.area === '' ? undefined : parseFloat(formData.area),
            soilType: formData.soilType ? (formData.soilType.charAt(0).toUpperCase() + formData.soilType.slice(1)) : 'Unknown',
            crop: Object.fromEntries(Object.entries(formData.crop).map(([k, v]) => [k, v === '' ? undefined : parseFloat(v)])),
            yield: {
                ...formData.yield,
                year: formData.yield.year === '' ? undefined : parseInt(formData.yield.year),
                area: formData.yield.area === '' ? undefined : parseFloat(formData.yield.area)
            },
            fertilizer: Object.fromEntries(Object.entries(formData.fertilizer).map(([k, v]) => [k, v === '' ? undefined : parseFloat(v)]))
        };

        try {
            if (editingPlot) {
                await plotService.updatePlot(editingPlot._id, cleanData);
                showToast(t.alerts?.updated || 'Plot updated successfully', 'success');
            } else {
                await plotService.createPlot(cleanData);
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

    const handleEdit = useCallback((plot, initialTab = 'basic') => {
        setEditingPlot(plot);
        setActiveTab(initialTab);
        setIsQuickEdit(initialTab !== 'basic');
        setFormData({
            name: plot.name,
            area: plot.area,
            location: plot.location,
            soilType: plot.soilType || 'Unknown',
            primaryCrop: plot.primaryCrop || '',
            description: plot.description || '',
            crop: {
                nitrogen: plot.crop?.nitrogen?.toString() || '',
                phosphorus: plot.crop?.phosphorus?.toString() || '',
                potassium: plot.crop?.potassium?.toString() || '',
                ph: plot.crop?.ph?.toString() || '',
                temperature: plot.crop?.temperature?.toString() || '',
                humidity: plot.crop?.humidity?.toString() || '',
                rainfall: plot.crop?.rainfall?.toString() || ''
            },
            yield: {
                state: plot.yield?.state || '',
                district: plot.yield?.district || '',
                season: plot.yield?.season || '',
                year: plot.yield?.year?.toString() || '',
                area: plot.yield?.area?.toString() || '',
                crop: plot.yield?.crop || ''
            },
            fertilizer: {
                nitrogen: plot.fertilizer?.nitrogen?.toString() || '',
                phosphorus: plot.fertilizer?.phosphorus?.toString() || '',
                potassium: plot.fertilizer?.potassium?.toString() || '',
                phLevel: plot.fertilizer?.phLevel?.toString() || '',
                temperature: plot.fertilizer?.temperature?.toString() || '',
                humidity: plot.fertilizer?.humidity?.toString() || '',
                rainfall: plot.fertilizer?.rainfall?.toString() || '',
                moisture: plot.fertilizer?.moisture?.toString() || ''
            },
            disease: {
                image: plot.disease?.image || ''
            }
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
                            {t.empty?.desc || "Start by adding your first farm plot to begin precision tracking and crop analysis."}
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
                                    <div className="h-1.5 bg-emerald-500 w-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-500 shadow-inner">
                                                <MapPin size={20} />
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

                                        <h3 className="text-lg font-black text-slate-900 mb-0.5 group-hover:text-emerald-700 transition-colors uppercase tracking-tight">{plot.name}</h3>
                                        <div className="flex items-center gap-1.5 text-slate-400 text-[9px] font-bold uppercase tracking-wider mb-3">
                                            <Navigation size={10} className="text-emerald-500" />
                                            {plot.location}
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 mb-4">
                                            <div className="bg-slate-50 rounded-xl p-3">
                                                <div className="text-[9px] font-black text-slate-400 uppercase mb-0.5 tracking-tight">{t.card?.area || "Area Size"}</div>
                                                <div className="text-base font-black text-slate-800">{plot.area} <span className="text-[10px]">{t.stats?.unit || "HA"}</span></div>
                                            </div>
                                            <div className="bg-slate-50 rounded-xl p-3">
                                                <div className="text-[9px] font-black text-slate-400 uppercase mb-0.5 tracking-tight">{t.card?.soilType || "Soil Type"}</div>
                                                <div className="text-base font-black text-slate-800 truncate">{t.soilTypes?.[plot.soilType?.toLowerCase()] || plot.soilType || t.card?.unknown || "Unknown"}</div>
                                            </div>
                                        </div>

                                        {plot.primaryCrop && (
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-[9px] font-black uppercase tracking-widest w-fit">
                                                <Sprout size={12} />
                                                {plot.primaryCrop}
                                            </div>
                                        )}

                                        <p className="mt-4 text-slate-500 text-xs line-clamp-2 italic font-medium mb-4">"{plot.description || t.card?.noDesc || 'No description provided for this field.'}"</p>

                                        {/* Quick Actions */}
                                        <div className="pt-3 border-t border-slate-100">
                                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">{t.analysisLabel || "Analysis Inputs:"}</div>
                                            <div className="grid grid-cols-4 gap-1.5">
                                                <button 
                                                    onClick={() => handleEdit(plot, 'crop')}
                                                    className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-all ${plot.crop?.nitrogen ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                >
                                                    <Leaf size={12} />
                                                    <span className="text-[7px] font-black mt-0.5 uppercase">{t.tabs?.crop || "Crop"}</span>
                                                </button>
                                                <button 
                                                    onClick={() => handleEdit(plot, 'yield')}
                                                    className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-all ${plot.yield?.state ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                >
                                                    <TrendingUp size={12} />
                                                    <span className="text-[7px] font-black mt-0.5 uppercase">{t.tabs?.yield || "Yield"}</span>
                                                </button>
                                                <button 
                                                    onClick={() => handleEdit(plot, 'fertilizer')}
                                                    className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-all ${plot.fertilizer?.nitrogen ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                >
                                                    <Zap size={12} />
                                                    <span className="text-[7px] font-black mt-0.5 uppercase">{t.tabs?.fertilizer || "Fertilizer"}</span>
                                                </button>
                                                <button 
                                                    onClick={() => handleEdit(plot, 'disease')}
                                                    className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-all ${plot.disease?.image ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                >
                                                    <Camera size={12} />
                                                    <span className="text-[7px] font-black mt-0.5 uppercase">{t.tabs?.disease || "Disease"}</span>
                                                </button>
                                            </div>
                                        </div>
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
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="relative bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden"
                            >
                                <div className="p-6 md:p-8">
                                    <div className="flex justify-between items-center mb-5">
                                        <div>
                                            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                                                {editingPlot ? t.modal?.refine : t.modal?.register}
                                            </h2>
                                            <p className="text-slate-400 font-bold uppercase text-[8px] tracking-widest mt-0.5">{t.modal?.systemRegistry}</p>
                                        </div>
                                        <button
                                            onClick={() => setShowAddModal(false)}
                                            className="w-8 h-8 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>

                                    {/* Tab Selector */}
                                    <div className="flex bg-slate-100/50 p-1 rounded-xl mb-6">
                                        {[
                                            { id: 'basic', label: t.tabs?.basic || 'Basic' },
                                            { id: 'crop', label: t.tabs?.crop || 'Crop' },
                                            { id: 'yield', label: t.tabs?.yield || 'Yield' },
                                            { id: 'fertilizer', label: t.tabs?.fertilizer || 'Fertilizer' },
                                            { id: 'disease', label: t.tabs?.disease || 'Disease' }
                                        ].filter(tab => !isQuickEdit || tab.id !== 'basic').map(tab => (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        {activeTab === 'basic' && (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{t.modal?.labels?.name || "Plot Name"}</label>
                                                        <Input
                                                            name="name"
                                                            placeholder={t.modal?.placeholders?.name || "e.g. North Ridge Field"}
                                                            value={formData.name}
                                                            onChange={handleInputChange}
                                                            required
                                                            icon={Landmark}
                                                            className="h-10 text-xs"
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{t.modal?.labels?.area || "Area (HA)"}</label>
                                                        <Input
                                                            name="area"
                                                            type="number"
                                                            step="0.1"
                                                            placeholder={t.modal?.placeholders?.area || "e.g. 5.5"}
                                                            value={formData.area}
                                                            onChange={handleInputChange}
                                                            required
                                                            icon={Maximize2}
                                                            className="h-10 text-xs"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{t.modal?.labels?.location || "Location"}</label>
                                                    <Input
                                                        name="location"
                                                        placeholder={t.modal?.placeholders?.location || "Village or GPS"}
                                                        value={formData.location}
                                                        onChange={handleInputChange}
                                                        required
                                                        icon={MapPin}
                                                        className="h-10 text-xs"
                                                    />
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{t.modal?.labels?.soil || "Soil Type"}</label>
                                                        <div className="relative">
                                                            <select
                                                                name="soilType"
                                                                value={formData.soilType}
                                                                onChange={handleInputChange}
                                                                className="w-full bg-slate-50 border-2 border-transparent rounded-lg p-2 text-slate-700 font-bold appearance-none focus:border-emerald-500 focus:bg-white focus:outline-none transition-all text-xs"
                                                            >
                                                                {soilTypes.map(type => <option key={type} value={type}>{t.soilTypes?.[type] || type}</option>)}
                                                            </select>
                                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                                <Info size={14} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{t.modal?.labels?.crop || "Main Crop"}</label>
                                                        <Input
                                                            name="primaryCrop"
                                                            placeholder={t.modal?.placeholders?.crop || "e.g. Basmati Rice"}
                                                            value={formData.primaryCrop}
                                                            onChange={handleInputChange}
                                                            icon={Sprout}
                                                            className="h-10 text-xs"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{t.modal?.labels?.notes || "Notes"}</label>
                                                    <textarea
                                                        name="description"
                                                        value={formData.description}
                                                        onChange={handleInputChange}
                                                        className="w-full bg-slate-50 border-2 border-transparent rounded-xl p-3 text-slate-700 font-medium h-20 focus:border-emerald-500 focus:bg-white focus:outline-none transition-all resize-none text-xs"
                                                        placeholder={t.modal?.placeholders?.notes || "Any specific characteristics..."}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === 'crop' && (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.nitrogen || "Nitrogen (N)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.N || "e.g. 50"} value={formData.crop.nitrogen} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, nitrogen: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.phosphorus || "Phosphorus (P)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.P || "e.g. 40"} value={formData.crop.phosphorus} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, phosphorus: e.target.value } })} type="number" />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.potassium || "Potassium (K)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.K || "e.g. 30"} value={formData.crop.potassium} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, potassium: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.ph || "pH Level"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.ph || "e.g. 6.5"} value={formData.crop.ph} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, ph: e.target.value } })} type="number" step="0.1" />
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.rainfall || "Avg Rainfall (mm)"}</label>
                                                    <Input className="h-9 text-xs" placeholder={cropT.placeholders?.rainfall || "e.g. 1200"} value={formData.crop.rainfall} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, rainfall: e.target.value } })} type="number" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.temperature || "Temp (°C)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.temperature || "e.g. 28"} value={formData.crop.temperature} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, temperature: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.humidity || "Humidity (%)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.humidity || "e.g. 70"} value={formData.crop.humidity} onChange={e => setFormData({ ...formData, crop: { ...formData.crop, humidity: e.target.value } })} type="number" />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === 'yield' && (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{yieldT.state || "State"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. Punjab" value={formData.yield.state} onChange={e => setFormData({ ...formData, yield: { ...formData.yield, state: e.target.value } })} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{yieldT.district || "District"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. Patiala" value={formData.yield.district} onChange={e => setFormData({ ...formData, yield: { ...formData.yield, district: e.target.value } })} />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{yieldT.area || "Area (HA)"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. 2.5" value={formData.yield.area} onChange={e => setFormData({ ...formData, yield: { ...formData.yield, area: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{yieldT.crop || "Crop Name"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. Rice" value={formData.yield.crop} onChange={e => setFormData({ ...formData, yield: { ...formData.yield, crop: e.target.value } })} />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{yieldT.season || "Season"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. Kharif" value={formData.yield.season} onChange={e => setFormData({ ...formData, yield: { ...formData.yield, season: e.target.value } })} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{yieldT.year || "Year"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. 2024" value={formData.yield.year} onChange={e => setFormData({ ...formData, yield: { ...formData.yield, year: e.target.value } })} type="number" />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === 'fertilizer' && (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-3 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.nitrogen || "N Value"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.N || "e.g. 90"} value={formData.fertilizer.nitrogen} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, nitrogen: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.phosphorus || "P Value"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.P || "e.g. 42"} value={formData.fertilizer.phosphorus} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, phosphorus: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.potassium || "K Value"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.K || "e.g. 43"} value={formData.fertilizer.potassium} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, potassium: e.target.value } })} type="number" />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.ph || "pH Level"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.ph || "e.g. 6.5"} value={formData.fertilizer.phLevel} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, phLevel: e.target.value } })} type="number" step="0.1" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{translations?.activity?.fertilizer?.moisture || "Moisture (%)"}</label>
                                                        <Input className="h-9 text-xs" placeholder="e.g. 35" value={formData.fertilizer.moisture} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, moisture: e.target.value } })} type="number" />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.temperature || "Temp (°C)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.temperature || "e.g. 25"} value={formData.fertilizer.temperature} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, temperature: e.target.value } })} type="number" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.humidity || "Humidity (%)"}</label>
                                                        <Input className="h-9 text-xs" placeholder={cropT.placeholders?.humidity || "e.g. 60"} value={formData.fertilizer.humidity} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, humidity: e.target.value } })} type="number" />
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1 tracking-widest">{cropT.rainfall || "Rainfall (mm)"}</label>
                                                    <Input className="h-9 text-xs" placeholder={cropT.placeholders?.rainfall || "e.g. 100"} value={formData.fertilizer.rainfall} onChange={e => setFormData({ ...formData, fertilizer: { ...formData.fertilizer, rainfall: e.target.value } })} type="number" />
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === 'disease' && (
                                            <div className="space-y-3 text-center">
                                                <div className="text-[9px] font-black text-slate-500 uppercase mb-3 tracking-widest">{translations?.forms?.disease?.sourceLabel || "Plot Disease Reference Image"}</div>
                                                {formData.disease.image ? (
                                                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden group">
                                                        <img src={formData.disease.image} alt="Preview" className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <button 
                                                                type="button"
                                                                onClick={() => setFormData({ ...formData, disease: { image: '' } })}
                                                                className="bg-white/20 backdrop-blur-md p-2 rounded-xl text-white hover:bg-rose-500 transition-all"
                                                            >
                                                                <Trash2 size={20} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <label className="flex flex-col items-center justify-center w-full aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-[24px] cursor-pointer hover:bg-slate-100 transition-all">
                                                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-3">
                                                            <Camera className="text-slate-400" size={24} />
                                                        </div>
                                                        <p className="text-slate-600 font-bold text-xs">{translations?.forms?.disease?.uploadText?.split(' ')[0] || "Upload"} Plot Image</p>
                                                        <p className="text-slate-400 font-medium text-[8px] mt-1 uppercase tracking-widest">{translations?.forms?.disease?.maxSize || "Max size 2MB"}</p>
                                                        <input 
                                                            type="file" 
                                                            className="hidden" 
                                                            accept="image/*"
                                                            onChange={(e) => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const reader = new FileReader();
                                                                    reader.onloadend = () => setFormData({ ...formData, disease: { image: reader.result } });
                                                                    reader.readAsDataURL(file);
                                                                }
                                                            }}
                                                        />
                                                    </label>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex gap-3 pt-1">
                                            <button
                                                type="button"
                                                onClick={() => setShowAddModal(false)}
                                                className="flex-1 py-2.5 text-slate-400 font-black uppercase text-[9px] tracking-widest hover:text-slate-600 transition-colors"
                                            >
                                                {t.actions?.abort || "Abort"}
                                            </button>
                                            <Button
                                                type="submit"
                                                isLoading={isSubmitting}
                                                className="flex-[2] py-2.5 bg-emerald-600 hover:bg-emerald-700 text-[10px] rounded-xl"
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
