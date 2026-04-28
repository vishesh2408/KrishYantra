import React, { useState, useEffect } from 'react';
import { aiService } from '../services/aiService';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import Card from '../../../components/ui/Card';
import plotService from '../../../services/plotService';
import { MapPin } from 'lucide-react';

import { useLanguage } from '../../../context/LanguageContext';
import { generateReport } from '../../../utils/pdfUtils';
import { useToast } from '../../../context/ToastContext';
import PdfReportCard from './PdfReportCard';
import { Download } from 'lucide-react';

const FertilizerRecommendForm = () => {
    const { translations, language } = useLanguage();
    const t = translations?.forms?.fertilizer;
    const common = translations?.forms?.common;
    const crop = translations?.forms?.crop;

    const [formData, setFormData] = useState({
        N: '', P: '', K: '', temperature: '', humidity: '', ph: '', rainfall: '', label: ''
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { showToast } = useToast();
    const [plots, setPlots] = useState([]);
    const [selectedPlot, setSelectedPlot] = useState('');

    useEffect(() => {
        const fetchPlots = async () => {
            try {
                const res = await plotService.getPlots();
                setPlots(res.data.data);
            } catch (err) {
                console.error("Failed to load plots", err);
            }
        };
        fetchPlots();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handlePlotChange = (e) => {
        const plotId = e.target.value;
        setSelectedPlot(plotId);

        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot) {
                setFormData(prev => ({
                    ...prev,
                    N: plot.fertilizer?.nitrogen?.toString() || prev.N,
                    P: plot.fertilizer?.phosphorus?.toString() || prev.P,
                    K: plot.fertilizer?.potassium?.toString() || prev.K,
                    ph: plot.fertilizer?.phLevel?.toString() || prev.ph,
                    temperature: plot.fertilizer?.temperature?.toString() || prev.temperature,
                    humidity: plot.fertilizer?.humidity?.toString() || prev.humidity,
                    rainfall: plot.fertilizer?.rainfall?.toString() || prev.rainfall,
                    label: plot.primaryCrop || prev.label
                }));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await aiService.predictFertilizer({
                ...formData,
                plotId: selectedPlot || undefined
            });
            setResult(res.data);
        } catch (err) {
            const errorMsg = err.response?.data?.error || common?.error || 'Failed to get recommendation';
            if (errorMsg.includes('not supported')) {
                showToast("Model is not trained for this crop", "error");
            } else {
                setError(errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        const success = await generateReport('fertilizer-report', `KrishYantra_Fertilizer_Advice_${Date.now()}.pdf`);
        if (!success) alert("Failed to generate PDF. Please try again.");
    };

    return (
        <Card className="w-full max-w-2xl mx-auto p-5">
            <h2 className="text-xl font-black mb-3 text-slate-800">
                {t?.title?.split(' ')[0]} <span className="text-emerald-600">{t?.title?.split(' ').slice(1).join(' ')}</span>
            </h2>

            <div className="mb-4 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                <label className="block text-[10px] font-black text-emerald-600 mb-1 uppercase tracking-[0.2em]">{translations?.forms?.disease?.selectPlot || "Deployment Plot"}</label>
                <div className="relative">
                    <select
                        value={selectedPlot}
                        onChange={handlePlotChange}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 pl-10 text-slate-700 font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all appearance-none text-sm"
                    >
                        <option value="">{language === 'hi' ? 'सामान्य (कोई विशिष्ट प्लॉट नहीं)' : 'General (No specific plot)'}</option>
                        {plots.map(plot => (
                            <option key={plot._id} value={plot._id}>{plot.name} ({plot.area} HA)</option>
                        ))}
                    </select>
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600">
                        <MapPin size={16} />
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                <Input label={crop?.nitrogen} name="N" type="number" value={formData.N} onChange={handleChange} required placeholder={crop?.placeholders?.N} />
                <Input label={crop?.phosphorus} name="P" type="number" value={formData.P} onChange={handleChange} required placeholder={crop?.placeholders?.P} />
                <Input label={crop?.potassium} name="K" type="number" value={formData.K} onChange={handleChange} required placeholder={crop?.placeholders?.K} />
                <Input label={crop?.temperature} name="temperature" type="number" value={formData.temperature} onChange={handleChange} required placeholder={crop?.placeholders?.temperature} />
                <Input label={crop?.humidity} name="humidity" type="number" value={formData.humidity} onChange={handleChange} required placeholder={crop?.placeholders?.humidity} />
                <Input label={crop?.ph} name="ph" type="number" value={formData.ph} onChange={handleChange} required placeholder={crop?.placeholders?.ph} />
                <Input label={crop?.rainfall} name="rainfall" type="number" value={formData.rainfall} onChange={handleChange} required placeholder={crop?.placeholders?.rainfall} />
                <Input label={t?.cropName} name="label" type="text" value={formData.label} onChange={handleChange} required placeholder={t?.placeholders?.cropName} />

                <div className="md:col-span-2 mt-2">
                    <Button type="submit" variant="primary" isLoading={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 py-2.5">
                        {t?.btn}
                    </Button>
                </div>
            </form>

            {error && !error.includes('not supported') && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-xl font-bold text-center border border-red-200">{error}</div>}

            {result && (
                <>
                    <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-lg text-center animate-fade-in shadow-inner">
                        <h3 className="text-lg font-semibold text-gray-700">{t?.success}</h3>
                        <p className="text-3xl font-bold text-emerald-600 mt-1">{result.fertilizer_name}</p>
                        <div className="mt-3 text-sm text-gray-600 bg-white p-3 rounded border shadow-sm">
                            <strong className="text-emerald-700">{t?.usage}:</strong> {result.fertilizer_use}
                        </div>
                        
                        <Button 
                            onClick={handleDownload} 
                            variant="primary" 
                            icon={Download}
                            className="mt-6 w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-700/20 transition-all active:scale-95"
                        >
                            Export Protocol
                        </Button>
                    </div>

                    {/* Hidden Report for PDF Capture */}
                    <div className="fixed -left-[9999px] top-0 pointer-events-none">
                        <PdfReportCard 
                            id="fertilizer-report"
                            type="fertilizer"
                            data={{
                                inputs: { 
                                    "Target Crop": formData.label,
                                    "Nitrogen (N)": formData.N, 
                                    "Phosphorus (P)": formData.P,
                                    "Potassium (K)": formData.K,
                                    "Soil pH": formData.ph
                                },
                                result: result.fertilizer_name,
                                advice: result.fertilizer_use
                            }}
                        />
                    </div>
                </>
            )}
        </Card>
    );
};

export default FertilizerRecommendForm;
