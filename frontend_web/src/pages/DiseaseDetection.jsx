import React, { useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { 
    Camera, 
    Upload, 
    Microscope, 
    AlertTriangle, 
    CheckCircle, 
    Download, 
    X 
} from 'lucide-react';
import { usePdf } from '../context/PdfContext';
import { aiService } from '../features/ai/services/aiService';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

const DiseaseDetection = () => {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const { downloadReport } = usePdf();
    const { showToast } = useToast();
    const { translations } = useLanguage();
    const t = translations?.aiTools?.disease || {};
    const tf = translations?.forms?.common || {};

    const handleImageChange = useCallback((e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
            setResult(null);
        }
    }, []);

    const handleAnalyze = useCallback(async () => {
        if (!image) return;
        setAnalyzing(true);

        try {
            const formData = new FormData();
            formData.append('image', image);

            const res = await aiService.detectDisease(formData);
            
            if (res.success) {
                setResult({
                    disease: res.data.diseaseName,
                    confidence: (res.data.confidence * 100).toFixed(0) + "%",
                    remedy: res.data.description || "Consult an expert for detailed treatment.",
                    severity: res.data.severity || "To be determined"
                });
                showToast("Analysis Complete!", "success");
            } else {
                showToast(res.error || "Analysis failed", "error");
            }
        } catch (error) {
            console.error(error);
            showToast("Failed to reach AI service", "error");
        } finally {
            setAnalyzing(false);
        }
    }, [image, showToast]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 px-4 pb-12">
            <Helmet>
                <title>Disease Detection | KrishYantra</title>
            </Helmet>

            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    <h1 className="text-4xl font-black text-slate-800 mb-2">Crop Disease Detector</h1>
                    <p className="text-slate-500">Upload a photo of your infected crop to identify diseases and get treatment advice.</p>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Upload Section */}
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-fit">
                        <div className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-colors ${preview ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'}`}>

                            {preview ? (
                                <div className="relative w-full">
                                    <img src={preview} alt="Preview" className="w-full h-64 object-cover rounded-xl" loading="lazy" />
                                    <button
                                        onClick={() => { setImage(null); setPreview(null); setResult(null); }}
                                        className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md text-slate-500 hover:text-red-500"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                                        <Camera size={32} />
                                    </div>
                                    <p className="font-bold text-slate-700">Click or Drag Image Here</p>
                                    <p className="text-xs text-slate-400 mt-2">Supports JPG, PNG (Max 5MB)</p>
                                </>
                            )}

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                disabled={!!preview}
                            />
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={!image || analyzing}
                            className="w-full mt-6 bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                        >
                            {analyzing ? (
                                <>
                                    <Microscope className="animate-spin" size={20} /> Analyzing...
                                </>
                            ) : (
                                <>
                                    <Upload size={20} /> Analyze Crop
                                </>
                            )}
                        </button>
                    </div>

                    {/* Results Section */}
                    <div className="space-y-6">
                        {analyzing && (
                            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center h-full min-h-[300px]">
                                <div className="relative w-24 h-24 mb-6">
                                    <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                                    <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                                    <Microscope className="absolute inset-0 m-auto text-emerald-500" size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800">Scanning Leaf Texture...</h3>
                                <p className="text-slate-400 mt-2">Checking for fungal patterns</p>
                            </div>
                        )}

                        {!analyzing && !result && (
                            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 border-dashed flex flex-col items-center justify-center h-full min-h-[300px] text-slate-400">
                                <AlertTriangle size={48} className="mb-4 opacity-50" />
                                <p>Analysis results will appear here</p>
                            </div>
                        )}

                        {!analyzing && result && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xl"
                            >
                                <div className="bg-amber-500 p-4 text-white flex justify-between items-center">
                                    <span className="font-bold flex items-center gap-2">
                                        <AlertTriangle size={20} /> Disease Detected
                                    </span>
                                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full font-bold">
                                        {result.confidence} Match
                                    </span>
                                </div>
                                <div className="p-6">
                                    <h2 className="text-2xl font-black text-slate-800 mb-1">{result.disease}</h2>
                                    <p className="text-amber-600 font-bold text-sm mb-6 flex items-center gap-1">
                                        Severity: {result.severity}
                                    </p>

                                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-6">
                                        <h4 className="font-bold text-emerald-800 mb-2 flex items-center gap-2">
                                            <CheckCircle size={16} /> Recommended Treatment
                                        </h4>
                                        <p className="text-emerald-700 text-sm leading-relaxed">
                                            {result.remedy}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => downloadReport({
                                            result: result.disease,
                                            confidence: parseFloat(result.confidence) / 100,
                                            advice: result.remedy,
                                            inputs: {
                                                "Severity": result.severity,
                                                "Specimen": "Visual Laboratory Analysis",
                                                "ID": "#KY-" + Math.random().toString(36).substr(2, 6).toUpperCase()
                                            }
                                        }, 'disease', preview)}
                                        className="w-full mb-4 bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Download size={18} /> Download Diagnostic Report
                                    </button>

                                    <div className="text-xs text-slate-400 text-center">
                                        *AI Diagnosis may not be 100% accurate. Consult an expert for confirmation.
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DiseaseDetection;
