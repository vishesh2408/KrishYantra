import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { TrendingUp, Scale, CloudRain, Thermometer, Bug, Sprout, CheckCircle2, MapPin, Calendar, Sun, Download } from 'lucide-react';
import { usePdf } from '../context/PdfContext';
import { aiService } from '../features/ai/services/aiService';
import { useToast } from '../context/ToastContext';
import PlotSelector from '../components/common/PlotSelector';

const YieldPredictor = () => {
    const { token } = useAuth();
    const { plots, selectedPlotId } = usePlotContext();

    // Form Data matching Backend Model (State, District, Year, Season, Crop, Area)
    const [formData, setFormData] = useState({
        state: '',
        district: '',
        year: new Date().getFullYear().toString(),
        season: '',
        crop: '',
        area: ''
    });

    // Options for Dropdowns
    const [options, setOptions] = useState({ states: [], districtsMap: {}, crops: [], seasons: [] });
    const [districts, setDistricts] = useState([]); // Filtered districts

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const { downloadReport } = usePdf();
    const { showToast } = useToast();

    // Fetch Options on Mount
    useEffect(() => {
        const fetchOptions = async () => {
            try {
                const res = await aiService.getYieldOptions();
                if (res.success) {
                    const data = res.data;
                    setOptions({
                        states: data.states || [],
                        districtsMap: data.districts || {},
                        crops: data.crops || [],
                        seasons: data.seasons || []
                    });
                }
            } catch (err) {
                console.error("Failed to load options", err);
                setError("Could not load location data. Please refresh.");
            }
        };
        fetchOptions();
    }, []);

    // Update Districts when State changes
    useEffect(() => {
        if (skipDistrictResetRef.current) {
            // Plot selection just set state + district together, skip the reset
            skipDistrictResetRef.current = false;
            if (formData.state && options.districtsMap[formData.state]) {
                setDistricts(options.districtsMap[formData.state]);
            }
            return;
        }
        if (formData.state && options.districtsMap[formData.state]) {
            setDistricts(options.districtsMap[formData.state]);
            setFormData(prev => ({ ...prev, district: '' })); // Reset district
        } else {
            setDistricts([]);
        }
    }, [formData.state, options.districtsMap]);

    const handleChange = useCallback((e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            // Payload must match app.py: State_Name, District_Name, Crop_Year, Season, Crop, Area
            const payload = {
                State_Name: formData.state,
                District_Name: formData.district,
                Crop_Year: Number(formData.year),
                Season: formData.season,
                Crop: formData.crop,
                Area: Number(formData.area),
                plotId: selectedPlotId || undefined
            };

            const res = await aiService.predictYield(payload);

            if (res.success) {
                setResult(res.data.predicted_production);
                showToast("Prediction Created!", "success");
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            } else {
                setError(res.error || 'Failed to predict yield');
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to predict yield. Please checkout inputs.');
        } finally {
            setLoading(false);
        }
    }, [formData, selectedPlotId, showToast]);

    // Flag to skip district reset when plot selection sets state + district together
    const skipDistrictResetRef = useRef(false);

    const handlePlotSelect = useCallback((plotId) => {
        if (!plotId) return;
        const plot = plots.find(p => p._id === plotId);
        if (plot) {
            // Helper: case-insensitive match against an array of option strings
            const findMatch = (value, list) => {
                if (!value || !list || list.length === 0) return '';
                const lower = value.toLowerCase().trim();
                return list.find(item => item.toLowerCase().trim() === lower) || '';
            };

            // Match state
            const plotState = plot.yield?.state || '';
            const matchedState = findMatch(plotState, options.states);

            // Match district against the matched state's districts
            const stateDistricts = matchedState && options.districtsMap[matchedState] ? options.districtsMap[matchedState] : [];
            const plotDistrict = plot.yield?.district || '';
            const matchedDistrict = findMatch(plotDistrict, stateDistricts);

            // Match crop
            const plotCrop = plot.yield?.crop || plot.primaryCrop || '';
            const matchedCrop = findMatch(plotCrop, options.crops);

            // Match season
            const plotSeason = plot.yield?.season || '';
            const matchedSeason = findMatch(plotSeason, options.seasons);

            // Set the flag so the state-change useEffect doesn't reset district
            if (matchedState || plotState) {
                skipDistrictResetRef.current = true;
            }

            setFormData(prev => ({
                ...prev,
                state: matchedState || plotState || prev.state,
                district: matchedDistrict || plotDistrict || prev.district,
                area: (plot.yield?.area || plot.area || prev.area).toString(),
                crop: matchedCrop || plotCrop || prev.crop,
                season: matchedSeason || plotSeason || prev.season,
                year: (plot.yield?.year || prev.year).toString()
            }));

            // Update districts list for the matched state
            if (matchedState && options.districtsMap[matchedState]) {
                setDistricts(options.districtsMap[matchedState]);
            }
        }
    }, [plots, options]);

    // Reusable Select Style
    const selectStyle = "block w-full p-4 text-slate-900 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none appearance-none cursor-pointer";

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6">
            <Helmet>
                <title>Yield Predictor | KrishYantra</title>
            </Helmet>

            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-4">
                        Crop Yield <span className="text-emerald-600">Predictor</span>
                    </h1>
                    <p className="text-slate-600 max-w-2xl mx-auto text-lg leading-relaxed">
                        Estimate your production in advance. Select your location and crop details to get an accurate yield forecast using our AI models.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-slate-100">
                        <PlotSelector onSelect={handlePlotSelect} />
                    </div>
                    {/* Location Details */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-emerald-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-600">
                                <MapPin size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Location Details</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">State</label>
                                <div className="relative">
                                    <select
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        required
                                        className={selectStyle}
                                    >
                                        <option value="">Select State</option>
                                        {options.states.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">District</label>
                                <div className="relative">
                                    <select
                                        name="district"
                                        value={formData.district}
                                        onChange={handleChange}
                                        required
                                        disabled={!formData.state}
                                        className={`${selectStyle} ${!formData.state ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <option value="">Select District</option>
                                        {districts.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Crop & Season Details */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-blue-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-blue-100 p-3 rounded-2xl text-blue-600">
                                <Sprout size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Crop Information</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Crop</label>
                                <div className="relative">
                                    <select
                                        name="crop"
                                        value={formData.crop}
                                        onChange={handleChange}
                                        required
                                        className={selectStyle}
                                    >
                                        <option value="">Select Crop</option>
                                        {options.crops.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Season</label>
                                <div className="relative">
                                    <select
                                        name="season"
                                        value={formData.season}
                                        onChange={handleChange}
                                        required
                                        className={selectStyle}
                                    >
                                        <option value="">Select Season</option>
                                        {options.seasons.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                </div>
                            </div>

                            <Input
                                label="Crop Year"
                                name="year"
                                placeholder="Year (e.g. 2024)"
                                type="number"
                                icon={Calendar}
                                value={formData.year}
                                onChange={handleChange}
                                required
                            />

                            <Input
                                label="Field Area (Hectares)"
                                name="area"
                                placeholder="Total area"
                                type="number"
                                icon={Scale}
                                value={formData.area}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-6 pt-4">
                        {error && (
                            <div className="w-full bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-center">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            size="lg"
                            isLoading={loading}
                            icon={TrendingUp}
                            className="w-full md:w-auto min-w-[250px] text-lg py-4 shadow-emerald-300"
                        >
                            Predict Yield
                        </Button>

                        {result && (
                            <div className="w-full mt-8 animate-fade-in-up">
                                <div className="bg-gradient-to-br from-emerald-600 to-green-500 rounded-3xl p-1 shadow-2xl shadow-emerald-200">
                                    <div className="bg-white rounded-[1.4rem] p-8 text-center relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500/10" />

                                        <div className="inline-flex items-center justify-center p-4 bg-emerald-100/50 rounded-full text-emerald-600 mb-6">
                                            <CheckCircle2 size={48} />
                                        </div>

                                        <h3 className="text-slate-500 font-medium uppercase tracking-wider text-sm mb-2">Estimated Yield</h3>
                                        <div className="text-5xl md:text-6xl font-black text-slate-800 mb-4 tracking-tight">
                                            {typeof result === 'number' ? result.toFixed(2) : result} <span className="text-2xl text-slate-400 font-bold">Tons</span>
                                        </div>
                                        <p className="text-slate-500 max-w-md mx-auto mb-8">
                                            Based on <strong>{formData.area} ha</strong> of <strong>{formData.crop}</strong> in <strong>{formData.district}</strong>.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => downloadReport({
                                                result: (typeof result === 'number' ? result.toFixed(2) : result) + " Tons",
                                                advice: "Harvest potential for " + formData.crop + " in " + formData.season + " season.",
                                                inputs: {
                                                    "State": formData.state,
                                                    "District": formData.district,
                                                    "Season": formData.season,
                                                    "Crop Year": formData.year,
                                                    "Crop Type": formData.crop,
                                                    "Area (Ha)": formData.area
                                                }
                                            }, 'yield')}
                                            className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all font-black uppercase tracking-widest"
                                        >
                                            <Download size={20} /> Download Report
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default YieldPredictor;
