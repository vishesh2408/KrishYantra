import { useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Sprout, TestTube, Thermometer, Droplets, CloudRain, Activity, CheckCircle2, Download } from 'lucide-react';
import { usePdf } from '../context/PdfContext';
import { aiService } from '../features/ai/services/aiService';
import { useToast } from '../context/ToastContext';
import Button from '../components/common/Button';
import useAuth from '../features/auth/hooks/useAuth';
import { usePlotContext } from '../context/PlotContext';
import PlotSelector from '../components/common/PlotSelector';
import Input from '../components/common/Input';

const CropAdvisor = () => {
    const { token } = useAuth();
    const { selectedPlotId } = usePlotContext(); // Assuming useAuth exposes token, if not I'll fetch from storage
    const [formData, setFormData] = useState({
        nitrogen: '',
        phosphorus: '',
        potassium: '',
        ph: '',
        temperature: '',
        humidity: '',
        rainfall: ''
    });

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const { downloadReport } = usePdf();
    const { showToast } = useToast();

    const handleChange = useCallback((e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await aiService.predictCrop({
                ...formData,
                plotId: selectedPlotId || undefined
            });

            if (res.success) {
                setResult(res.recommendation);
                showToast("Recommendation Ready!", "success");
                // Scroll to result
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            } else {
                setError(res.error || 'Failed to get recommendation');
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to get recommendation. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [formData, selectedPlotId, showToast]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6">
            <Helmet>
                <title>Crop Advisor | KrishYantra</title>
            </Helmet>

            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-4">
                        AI Crop <span className="text-emerald-600">Advisor</span>
                    </h1>
                    <p className="text-slate-600 max-w-2xl mx-auto text-lg leading-relaxed">
                        Our underlying project utilizes Artificial Intelligence (AI) and Machine Learning (ML) models to recommend the most suitable crops, predict potential yield, and optimize farming practices based on soil, weather, and environmental data.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-slate-100">
                        <PlotSelector />
                    </div>
                    {/* Soil Data Section */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-emerald-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-600">
                                <TestTube size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Soil Parameters</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <Input
                                label="Nitrogen Content (N)"
                                name="nitrogen"
                                placeholder="Ratio of Nitrogen usage"
                                type="number"
                                icon={Activity}
                                value={formData.nitrogen}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Phosphorus Content (P)"
                                name="phosphorus"
                                placeholder="Ratio of Phosphorus usage"
                                type="number"
                                icon={Activity}
                                value={formData.phosphorus}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Potassium Content (K)"
                                name="potassium"
                                placeholder="Ratio of Potassium usage"
                                type="number"
                                icon={Activity}
                                value={formData.potassium}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Soil pH Level"
                                name="ph"
                                placeholder="pH value (0-14)"
                                type="number"
                                step="0.1"
                                icon={TestTube}
                                value={formData.ph}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* Environmental Data Section */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border border-blue-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-blue-100 p-3 rounded-2xl text-blue-600">
                                <CloudRain size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Environmental Factors</h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            <Input
                                label="Temperature"
                                name="temperature"
                                placeholder="Avg Temp (°C)"
                                type="number"
                                icon={Thermometer}
                                value={formData.temperature}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Humidity"
                                name="humidity"
                                placeholder="Relative Humidity (%)"
                                type="number"
                                icon={Droplets}
                                value={formData.humidity}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Rainfall"
                                name="rainfall"
                                placeholder="Rainfall (mm)"
                                type="number"
                                icon={CloudRain}
                                value={formData.rainfall}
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
                            icon={Sprout}
                            className="w-full md:w-auto min-w-[250px] text-lg py-4 shadow-emerald-300"
                        >
                            Get Recommendation
                        </Button>

                        {result && (
                            <div className="w-full mt-8 animate-fade-in-up">
                                <div className="bg-gradient-to-br from-emerald-600 to-green-500 rounded-3xl p-1 shadow-2xl shadow-emerald-200">
                                    <div className="bg-white rounded-[1.4rem] p-8 text-center relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500/10" />

                                        <div className="inline-flex items-center justify-center p-4 bg-emerald-100/50 rounded-full text-emerald-600 mb-6">
                                            <CheckCircle2 size={48} />
                                        </div>

                                        <h3 className="text-slate-500 font-medium uppercase tracking-wider text-sm mb-2">Recommended Crop</h3>
                                        <div className="text-5xl md:text-6xl font-black text-slate-800 mb-4 tracking-tight">
                                            {result}
                                        </div>
                                        <p className="text-slate-500 max-w-md mx-auto mb-8">
                                            Based on your soil and environmental data, <strong>{result}</strong> is the optimal crop for maximum yield potential.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => downloadReport({
                                                result: result,
                                                advice: "Optimal crop for identified nutrient and environmental profile.",
                                                inputs: {
                                                    "Nitrogen (N)": formData.nitrogen,
                                                    "Phosphorus (P)": formData.phosphorus,
                                                    "Potassium (K)": formData.potassium,
                                                    "pH Level": formData.ph,
                                                    "Temperature": formData.temperature + "°C",
                                                    "Humidity": formData.humidity + "%",
                                                    "Rainfall": formData.rainfall + "mm"
                                                }
                                            }, 'crop')}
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

export default CropAdvisor;
