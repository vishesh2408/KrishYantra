import React, { useState, useEffect, useCallback } from 'react';
import { aiService } from '../services/aiService';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import Card from '../../../components/ui/Card';
import plotService from '../../../services/plotService';
import { MapPin } from 'lucide-react';

import { useLanguage } from '../../../context/LanguageContext';
import { generateReport } from '../../../utils/pdfUtils';
import PdfReportCard from './PdfReportCard';
import { Download } from 'lucide-react';

const CropRecommendForm = () => {
    const { translations, language } = useLanguage();
    const t = translations?.forms?.crop;
    const common = translations?.forms?.common;

    const [formData, setFormData] = useState({
        N: '', P: '', K: '', temperature: '', humidity: '', ph: '', rainfall: ''
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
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

    const handlePlotSelect = useCallback((plotId) => {
        setSelectedPlot(plotId);
        if (!plotId) return;

        const plot = plots.find(p => p._id === plotId);
        if (plot && plot.crop) {
            setFormData({
                N: plot.crop.nitrogen?.toString() || '',
                P: plot.crop.phosphorus?.toString() || '',
                K: plot.crop.potassium?.toString() || '',
                temperature: plot.crop.temperature?.toString() || '',
                humidity: plot.crop.humidity?.toString() || '',
                ph: plot.crop.ph?.toString() || '',
                rainfall: plot.crop.rainfall?.toString() || ''
            });
        }
    }, [plots]);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        if (name === 'plotId') {
            handlePlotSelect(value);
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    }, [handlePlotSelect]);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await aiService.predictCrop({
                ...formData,
                plotId: selectedPlot || undefined
            });
            setResult(res.data.prediction);
        } catch (err) {
            setError(err.response?.data?.error || common?.error || 'Failed to get recommendation');
        } finally {
            setLoading(false);
        }
    }, [formData, selectedPlot, common?.error]);

    const handleDownload = useCallback(async () => {
        const success = await generateReport('crop-report', `KrishYantra_Crop_Recommendation_${Date.now()}.pdf`);
        if (!success) alert("Failed to generate PDF. Please try again.");
    }, []);

    return (
        <Card className="w-full max-w-2xl mx-auto p-5">
            <h2 className="text-xl font-black mb-3 text-slate-800">
                {t?.title?.split(' ')[0]} <span className="text-emerald-600">{t?.title?.split(' ').slice(1).join(' ')}</span>
            </h2>

            <div className="mb-4 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                <label className="block text-[10px] font-black text-emerald-600 mb-1 uppercase tracking-[0.2em]">{translations?.forms?.disease?.selectPlot || "Select Farm Plot (Optional)"}</label>
                <div className="relative">
                    <select
                        name="plotId"
                        value={selectedPlot}
                        onChange={handleChange}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 pl-10 text-slate-700 font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all appearance-none text-sm"
                    >
                        <option value="">{language === 'hi' ? 'सामान्य भविष्यवाणी (कोई प्लॉट नहीं)' : 'General Prediction (No Plot)'}</option>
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
                <Input label={t?.nitrogen} name="N" type="number" value={formData.N} onChange={handleChange} required placeholder={t?.placeholders?.N} />
                <Input label={t?.phosphorus} name="P" type="number" value={formData.P} onChange={handleChange} required placeholder={t?.placeholders?.P} />
                <Input label={t?.potassium} name="K" type="number" value={formData.K} onChange={handleChange} required placeholder={t?.placeholders?.K} />
                <Input label={t?.temperature} name="temperature" type="number" value={formData.temperature} onChange={handleChange} required placeholder={t?.placeholders?.temperature} />
                <Input label={t?.humidity} name="humidity" type="number" value={formData.humidity} onChange={handleChange} required placeholder={t?.placeholders?.humidity} />
                <Input label={t?.ph} name="ph" type="number" value={formData.ph} onChange={handleChange} required placeholder={t?.placeholders?.ph} />
                <Input label={t?.rainfall} name="rainfall" type="number" value={formData.rainfall} onChange={handleChange} required placeholder={t?.placeholders?.rainfall} />

                <div className="md:col-span-2 mt-2">
                    <Button type="submit" variant="primary" isLoading={loading} className="w-full py-2.5">
                        {t?.btn}
                    </Button>
                </div>
            </form>

            {error && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

            {result && (
                <>
                    <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-lg text-center animate-fade-in shadow-inner">
                        <h3 className="text-xl font-semibold text-gray-700">{t?.success}</h3>
                        <p className="text-4xl font-bold text-green-600 mt-2 uppercase tracking-tight">{result}</p>
                        
                        <Button 
                            onClick={handleDownload} 
                            variant="primary" 
                            icon={Download}
                            className="mt-6 w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-700/20 transition-all active:scale-95"
                        >
                            Export Soil Intelligence
                        </Button>
                    </div>

                    {/* Hidden Report for PDF Capture */}
                    <div className="fixed -left-[9999px] top-0 pointer-events-none">
                        <PdfReportCard 
                            id="crop-report"
                            type="crop"
                            data={{
                                inputs: { 
                                    "Nitrogen (N)": formData.N, 
                                    "Phosphorus (P)": formData.P,
                                    "Potassium (K)": formData.K,
                                    "pH Level": formData.ph,
                                    "Temp": formData.temperature + "°C",
                                    "Rainfall": formData.rainfall + "mm"
                                },
                                result: result,
                                advice: `The soil configuration indicates optimal conditions for ${result}. Maintain consistent irrigation and check phosphorus levels in the next cycle.`
                            }}
                        />
                    </div>
                </>
            )}
        </Card>
    );
};

export default CropRecommendForm;
