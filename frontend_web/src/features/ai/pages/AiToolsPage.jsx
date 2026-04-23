import React, { useState, useEffect, Suspense, lazy, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Loader } from 'lucide-react';

import { useLanguage } from '../../../context/LanguageContext';

// Lazy Load Components
const CropRecommendForm = lazy(() => import('../components/CropRecommendForm'));
const FertilizerRecommendForm = lazy(() => import('../components/FertilizerRecommendForm'));
const YieldPredictionForm = lazy(() => import('../components/YieldPredictionForm'));
const DiseaseDetectionForm = lazy(() => import('../components/DiseaseDetectionForm'));

const AiToolsPage = () => {
    const location = useLocation();
    const { translations } = useLanguage();
    const t = translations?.aiTools;

    // Logic to determine initial tab from URL
    const initialTab = useMemo(() => {
        const path = location.pathname;
        if (path.includes('crop-advisor')) return 'crop';
        if (path.includes('fertilizer-advisor')) return 'fertilizer';
        if (path.includes('yield-predictor')) return 'yield';
        if (path.includes('disease-detection')) return 'disease';
        return 'crop';
    }, [location.pathname]);

    const [activeTab, setActiveTab] = useState(initialTab);

    useEffect(() => {
        setActiveTab(initialTab);
    }, [initialTab]);

    const tabs = useMemo(() => [
        { id: 'crop', label: t?.tabs?.crop || 'Crop Recommendation', icon: '🌾' },
        { id: 'fertilizer', label: t?.tabs?.fertilizer || 'Fertilizer Prediction', icon: '🧪' },
        { id: 'yield', label: t?.tabs?.yield || 'Yield Prediction', icon: '📊' },
        { id: 'disease', label: t?.tabs?.disease || 'Disease Detection', icon: '🦠' },
    ], [t]);

    const activeTool = useMemo(() => tabs.find(tab => tab.id === activeTab), [tabs, activeTab]);

    return (
        <div className="min-h-screen bg-transparent pb-20">


            <div className="container mx-auto px-4 pt-20">
                <header className="text-center mb-6">
                    <h1 className="text-3xl font-black text-slate-900 mb-1 transition-colors">
                        {(activeTool?.label || t?.title)?.split(' ')[0]} <span className="text-emerald-600">{(activeTool?.label || t?.title)?.split(' ').slice(1).join(' ')}</span>
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-slate-400 transition-colors">{t?.subtitle}</p>
                </header>

                {/* Content Area */}
                <div className="animate-fade-in-up min-h-[400px]">
                    <Suspense fallback={
                        <div className="flex justify-center items-center h-64">
                            <Loader className="animate-spin text-emerald-600" size={48} />
                        </div>
                    }>
                        {activeTab === 'crop' && <CropRecommendForm />}
                        {activeTab === 'fertilizer' && <FertilizerRecommendForm />}
                        {activeTab === 'yield' && <YieldPredictionForm />}
                        {activeTab === 'disease' && <DiseaseDetectionForm />}
                    </Suspense>
                </div>

            </div>
        </div>
    );
};

export default AiToolsPage;
