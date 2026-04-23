import React, { useState } from 'react';
import { aiService } from '../services/aiService';
import Button from '../../../components/common/Button';
import Card from '../../../components/ui/Card';

import { useLanguage } from '../../../context/LanguageContext';
import { generateReport } from '../../../utils/pdfUtils';
import PdfReportCard from './PdfReportCard';
import { Download } from 'lucide-react';

const DiseaseDetectionForm = () => {
    const { translations } = useLanguage();
    const t = translations?.forms?.disease;
    const common = translations?.forms?.common;

    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
            setResult(null);
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError("Please upload an image first.");
            return;
        }

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('image', file);

            const res = await aiService.detectDisease(formData);
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || common?.error || 'Failed to detect disease');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        const success = await generateReport('disease-report', `KrishYantra_Disease_Report_${Date.now()}.pdf`);
        if (!success) alert("Failed to generate PDF. Please try again.");
    };

    return (
        <Card className="w-full max-w-2xl mx-auto p-5">
            <h2 className="text-xl font-black mb-3 text-slate-800">
                {t?.title?.split(' ')[0]} <span className="text-emerald-600">{t?.title?.split(' ').slice(1).join(' ')}</span>
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition cursor-pointer relative min-h-[160px]">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {preview ? (
                        <img src={preview} alt="Prevention" className="max-h-48 object-contain rounded shadow-md" loading="lazy" />
                    ) : (
                        <div className="text-center text-gray-500">
                            <span className="block text-3xl mb-1">📸</span>
                            <p className="text-sm font-medium">{t?.uploadText}</p>
                        </div>
                    )}
                </div>

                <Button type="submit" variant="primary" isLoading={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 py-2.5">
                    {t?.btn}
                </Button>

                <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                     <span className="text-xs">🔒</span>
                     <p className="text-[9px] text-slate-500 font-medium leading-tight">
                         Your photos are processed securely by our AI engine for disease identification only. We do not store or share your personal images with third parties.
                     </p>
                </div>
            </form>

            {error && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

            {result && (
                <>
                    <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-lg text-center animate-fade-in">
                        <h3 className="text-lg font-semibold text-gray-700">{t?.success}</h3>
                        <p className="text-3xl font-bold text-emerald-600 mt-2 capitalize">{result.disease.replace(/_/g, ' ')}</p>
                        <div className="mt-2 flex items-center justify-center gap-2">
                             <p className="text-sm text-gray-600 italic">"{result.description}"</p>
                        </div>
                        <p className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-widest">{t?.confidence} {(result.confidence * 100).toFixed(2)}%</p>
                        
                        <Button 
                            onClick={handleDownload} 
                            variant="primary" 
                            icon={Download}
                            className="mt-6 w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-700/20 transition-all active:scale-95"
                        >
                            Download Diagnostic Report
                        </Button>
                    </div>

                    {/* Hidden Report for PDF Capture */}
                    <div className="fixed -left-[9999px] top-0 pointer-events-none">
                        <PdfReportCard 
                            id="disease-report"
                            type="disease"
                            image={preview}
                            data={{
                                inputs: { 
                                    "Specimen": file?.name, 
                                    "Format": file?.type?.split('/')[1]?.toUpperCase(),
                                    "Size": (file?.size / 1024).toFixed(1) + " KB"
                                },
                                result: result.disease.replace(/_/g, ' '),
                                confidence: result.confidence,
                                advice: result.description
                            }}
                        />
                    </div>
                </>
            )}
        </Card>
    );
};

export default DiseaseDetectionForm;
