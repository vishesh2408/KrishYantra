import React, { useState, useEffect, useCallback, useMemo } from 'react';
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

const YieldPredictionForm = () => {
    const { translations, language } = useLanguage();
    const t = translations?.forms?.yield;
    const common = translations?.forms?.common;

    const [formData, setFormData] = useState({
        State_Name: '', District_Name: '', Crop_Year: new Date().getFullYear(), Season: '', Crop: '', Area: ''
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [options, setOptions] = useState({ locations: {}, crops: [], seasons: [] });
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

    const handlePlotChange = useCallback((e) => {
        const plotId = e.target.value;
        setSelectedPlot(plotId);

        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot) {
                // Helper: case-insensitive match against an array of option strings
                const findMatch = (value, list) => {
                    if (!value || !list || list.length === 0) return '';
                    const lower = value.toLowerCase().trim();
                    return list.find(item => item.toLowerCase().trim() === lower) || '';
                };

                // Match state against available location keys
                const stateKeys = options?.locations ? Object.keys(options.locations) : [];
                const plotState = plot.yield?.state || '';
                const matchedState = findMatch(plotState, stateKeys);

                // Match district against the districts of the matched state
                const stateDistricts = matchedState && options.locations?.[matchedState] ? options.locations[matchedState] : [];
                const plotDistrict = plot.yield?.district || '';
                const matchedDistrict = findMatch(plotDistrict, stateDistricts);

                // Match crop against available crops
                const availableCrops = options?.crops ? [...new Set(options.crops)] : [];
                const plotCrop = plot.yield?.crop || plot.primaryCrop || '';
                const matchedCrop = findMatch(plotCrop, availableCrops);

                // Match season against available seasons
                const availableSeasons = options?.seasons ? [...new Set(options.seasons)] : [];
                const plotSeason = plot.yield?.season || '';
                const matchedSeason = findMatch(plotSeason, availableSeasons);

                setFormData(prev => ({
                    ...prev,
                    State_Name: matchedState || plotState || prev.State_Name,
                    District_Name: matchedDistrict || plotDistrict || prev.District_Name,
                    Area: plot.yield?.area || plot.area || prev.Area,
                    Crop: matchedCrop || plotCrop || prev.Crop,
                    Season: matchedSeason || plotSeason || prev.Season,
                    Crop_Year: plot.yield?.year || prev.Crop_Year
                }));
            }
        }
    }, [plots, options]);

    useEffect(() => {
        const fetchOptions = async () => {
            try {
                const res = await aiService.getYieldOptions();
                let validData = null;
                if (res?.locations) validData = res;
                else if (res?.data?.locations) validData = res.data;

                if (validData) {
                    setOptions(validData);
                }
            } catch (err) {
                console.error("Failed to load options", err);
            }
        };
        fetchOptions();
    }, []);

    const handleChange = useCallback((e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }, []);

    const handleStateChange = useCallback((e) => {
        setFormData(prev => ({
            ...prev,
            State_Name: e.target.value,
            District_Name: ''
        }));
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await aiService.predictYield({
                ...formData,
                plotId: selectedPlot || undefined
            });
            setResult(res.data.predicted_production);
        } catch (err) {
            setError(err.response?.data?.error || common?.error || 'Failed to predict yield');
        } finally {
            setLoading(false);
        }
    }, [formData, selectedPlot, common?.error]);

    const handleDownload = async () => {
        const success = await generateReport('yield-report', `KrishYantra_Yield_Forecast_${Date.now()}.pdf`);
        if (!success) alert("Failed to generate PDF. Please try again.");
    };

    const stateKey = useMemo(() => {
        if (!options?.locations) return null;
        if (options.locations[formData.State_Name]) return formData.State_Name;
        return Object.keys(options.locations).find(k => k.toLowerCase() === formData.State_Name?.toLowerCase()?.trim());
    }, [options.locations, formData.State_Name]);

    const districts = useMemo(() => (stateKey ? options.locations[stateKey] : []), [stateKey, options.locations]);
    const crops = useMemo(() => [...new Set(options.crops)].sort(), [options.crops]);
    const seasons = useMemo(() => [...new Set(options.seasons)].sort(), [options.seasons]);

    return (
        <Card className="w-full max-w-2xl mx-auto p-5">
            <h2 className="text-xl font-black mb-3 text-slate-800">
                {t?.title?.split(' ')[0]} <span className="text-emerald-600">{t?.title?.split(' ').slice(1).join(' ')}</span>
            </h2>

            <div className="mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <label className="block text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">{translations?.forms?.disease?.selectPlot || "Select Registered Plot"}</label>
                <div className="relative">
                    <select
                        value={selectedPlot}
                        onChange={handlePlotChange}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 pl-10 text-slate-700 font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all appearance-none text-sm"
                    >
                        <option value="">{t?.selectPlot ? (language === 'hi' ? 'सामान्य भविष्यवाणी' : 'General Prediction') : (language === 'hi' ? 'सामान्य भविष्यवाणी' : 'General Prediction')}</option>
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

                {/* State Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{t?.state}</label>
                    <select
                        name="State_Name"
                        value={formData.State_Name}
                        onChange={handleStateChange}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm font-bold text-slate-700"
                        required
                    >
                        <option value="">{common?.select} {t?.state}</option>
                        {formData.State_Name && !(options?.locations && Object.keys(options.locations).some(s => s.toLowerCase() === formData.State_Name.toLowerCase())) && (
                            <option value={formData.State_Name}>{formData.State_Name}</option>
                        )}
                        {options?.locations && Object.keys(options.locations).sort().map(state => (
                            <option key={state} value={state}>{state}</option>
                        ))}
                    </select>
                </div>

                {/* District Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
                        {t?.district}
                    </label>
                    <select
                        name="District_Name"
                        value={formData.District_Name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm font-bold text-slate-700"
                        required
                        disabled={districts.length === 0 && !formData.District_Name}
                    >
                        <option value="">{common?.select} {t?.district}</option>
                        {formData.District_Name && !districts.some(d => d.toLowerCase() === formData.District_Name.toLowerCase()) && (
                            <option value={formData.District_Name}>{formData.District_Name}</option>
                        )}
                        {districts.map((dist, index) => (
                            <option key={`${dist}-${index}`} value={dist}>{dist}</option>
                        ))}
                    </select>
                </div>

                {/* Crop Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{t?.crop}</label>
                    <select
                        name="Crop"
                        value={formData.Crop}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm font-bold text-slate-700"
                        required
                    >
                        <option value="">{common?.select} {t?.crop}</option>
                        {formData.Crop && !crops.some(c => c.toLowerCase() === formData.Crop.toLowerCase()) && (
                            <option value={formData.Crop}>{formData.Crop}</option>
                        )}
                        {crops.map((crop, index) => (
                            <option key={`${crop}-${index}`} value={crop}>{crop}</option>
                        ))}
                    </select>
                </div>

                {/* Season Dropdown */}
                <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{t?.season}</label>
                    <select
                        name="Season"
                        value={formData.Season}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm font-bold text-slate-700"
                        required
                    >
                        <option value="">{common?.select} {t?.season}</option>
                        {formData.Season && !seasons.some(s => s.toLowerCase() === formData.Season.toLowerCase()) && (
                            <option value={formData.Season}>{formData.Season}</option>
                        )}
                        {seasons.map((season, index) => (
                            <option key={`${season}-${index}`} value={season}>{season}</option>
                        ))}
                    </select>
                </div>

                <Input label={t?.year} name="Crop_Year" type="number" value={formData.Crop_Year} onChange={handleChange} required />
                <Input label={t?.area} name="Area" type="number" value={formData.Area} onChange={handleChange} required />

                <div className="md:col-span-2 mt-2">
                    <Button type="submit" variant="primary" isLoading={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 py-2.5">
                        {t?.btn}
                    </Button>
                </div>
            </form>

            {error && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

            {result && (
                <>
                    <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-lg text-center animate-fade-in shadow-inner">
                        <h3 className="text-lg font-semibold text-gray-700">{t?.success}</h3>
                        <p className="text-4xl font-bold text-emerald-600 mt-1 tracking-tight">{parseFloat(result).toFixed(2)}</p>
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{t?.unit}</span>
                        
                        <Button 
                            onClick={handleDownload} 
                            variant="primary" 
                            icon={Download}
                            className="mt-6 w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-700/20 transition-all active:scale-95"
                        >
                            Export Yield Projections
                        </Button>
                    </div>

                    {/* Hidden Report for PDF Capture */}
                    <div className="fixed -left-[9999px] top-0 pointer-events-none">
                        <PdfReportCard 
                            id="yield-report"
                            type="yield"
                            data={{
                                inputs: { 
                                    "Region": formData.State_Name + ", " + formData.District_Name,
                                    "Specie": formData.Crop, 
                                    "Season": formData.Season,
                                    "Area": formData.Area + " HA",
                                    "Year": formData.Crop_Year
                                },
                                result: parseFloat(result).toFixed(2) + " " + (t?.unit || "Tons"),
                                advice: `Projected yield for ${formData.Crop} in ${formData.District_Name} is based on historical patterns and current area allocation. Plan logistics for ${parseFloat(result).toFixed(0)} units of production.`
                            }}
                        />
                    </div>
                </>
            )}
        </Card>
    );
};

export default YieldPredictionForm;
