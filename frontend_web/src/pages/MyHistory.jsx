import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/apiClient';
import { Helmet } from 'react-helmet-async';
import { History, Sprout, TrendingUp, Calendar, MapPin, Bug, FlaskConical, AlertTriangle, Eye, EyeOff, Download, Plus, MessageCircle, CheckCircle } from 'lucide-react';
import useAuth from '../features/auth/hooks/useAuth';
import { Link } from 'react-router-dom';
import { usePdf } from '../context/PdfContext';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

// Simple Button wrapper if common/Button is not fit for 'Link' usage or we want specific styling
const LinkButton = ({ to, children }) => (
    <Link to={to} className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-sm font-black uppercase tracking-widest rounded-2xl text-white bg-emerald-600 hover:bg-emerald-700 transition-all hover:scale-105 active:scale-95">
        {children}
    </Link>
);

const MyHistory = () => {
    const { token } = useAuth();
    const { translations } = useLanguage();
    const [soilHistory, setSoilHistory] = useState([]);
    const [yieldHistory, setYieldHistory] = useState([]);
    const [fertilizerHistory, setFertilizerHistory] = useState([]);
    const [diseaseHistory, setDiseaseHistory] = useState([]);
    const [expertHistory, setExpertHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('soil');
    const { downloadReport } = usePdf();

    const ta = translations?.activity;
    const t = translations?.nav || {};
    const tf = translations?.forms?.common || {};
    const tp = translations?.precision || {};

    const handleDownloadHistory = useCallback(async (type, record) => {
        // Map history record to downloadReport format
        let reportData = {};
        let reportType = type;

        if (type === 'soil') {
            reportData = {
                predictionDate: record.createdAt,
                inputs: { 
                    "Nitrogen (N)": record.nitrogen, 
                    "Phosphorus (P)": record.phosphorus,
                    "Potassium (K)": record.potassium,
                    "pH Level": record.ph,
                    "Temp": record.temperature + "°C",
                    "Rainfall": record.rainfall + "mm"
                },
                result: record.cropRecommended,
                advice: "Based on historical soil patterns and environmental data."
            };
            reportType = 'crop';
        } else if (type === 'yield') {
            reportData = {
                predictionDate: record.createdAt,
                inputs: { 
                    "Region": record.state + ", " + record.district,
                    "Specie": record.crop || record.cropType, 
                    "Season": record.season,
                    "Area": record.area + " HA",
                    "Year": record.year
                },
                result: record.predictedYield + " Tons",
                advice: "Yield projection based on regional historical averages and area allocation."
            };
        } else if (type === 'fertilizer') {
            reportData = {
                predictionDate: record.createdAt,
                inputs: { 
                    "Target Crop": record.cropType,
                    "Soil Type": record.soilType,
                    "Nitrogen (N)": record.nitrogen, 
                    "Phosphorus (P)": record.phosphorus,
                    "Potassium (K)": record.potassium
                },
                result: record.fertilizerRecommended,
                advice: "Fertilization protocol generated from soil nutrient analysis."
            };
        } else if (type === 'disease') {
            reportData = {
                predictionDate: record.createdAt,
                inputs: { 
                    "Specimen ID": record._id.slice(-6).toUpperCase(),
                    "Detected On": new Date(record.createdAt).toLocaleDateString()
                },
                result: record.diseaseName,
                confidence: record.confidence,
                advice: record.description || "Consult an expert for detailed treatment."
            };
        }

        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const imageUrl = record.imagePath ? `${apiUrl.replace(/\/api$/, '')}/${record.imagePath}` : null;
        await downloadReport(reportData, reportType, imageUrl);
    }, [downloadReport]);

    const fetchData = async () => {
        try {
            const [soilRes, yieldRes, fertRes, diseaseRes, expertRes] = await Promise.all([
                api.get('/soil'),
                api.get('/yield'),
                api.get('/ai/fertilizer-history'),
                api.get('/ai/disease-history'),
                api.get('/queries/my')
            ]);

            if (soilRes.data.success) setSoilHistory(soilRes.data.data);
            if (yieldRes.data.success) setYieldHistory(yieldRes.data.data);
            if (fertRes.data.success) setFertilizerHistory(fertRes.data.data);
            if (diseaseRes.data.success) setDiseaseHistory(diseaseRes.data.data);
            if (expertRes.data.success) setExpertHistory(expertRes.data.data);
        } catch (err) {
            console.error("Failed to fetch history", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Refresh button handler
    const handleRefresh = () => {
        setLoading(true);
        fetchData();
    };

    const activeList = useMemo(() => {
        switch (activeTab) {
            case 'soil': return soilHistory;
            case 'yield': return yieldHistory;
            case 'fertilizer': return fertilizerHistory;
            case 'disease': return diseaseHistory;
            case 'expert': return expertHistory;
            default: return [];
        }
    }, [activeTab, soilHistory, yieldHistory, fertilizerHistory, diseaseHistory, expertHistory]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6">
            <Helmet>
                <title>My Activity | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">
                            {(ta?.title || t.myActivity)?.split(' ')[0]} <span className="text-emerald-600">{(ta?.title || t.myActivity)?.split(' ').slice(1).join(' ')}</span>
                        </h1>
                        <p className="text-slate-500 font-medium">{ta?.subtitle || 'Track your farming history and AI predictions.'}</p>
                    </div>

                    <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100 overflow-x-auto hide-scrollbar">
                        <TabButton active={activeTab === 'soil'} onClick={() => setActiveTab('soil')} label={ta?.tabs?.crop || 'Crops'} icon={<Sprout size={16} />} />
                        <TabButton active={activeTab === 'yield'} onClick={() => setActiveTab('yield')} label={ta?.tabs?.yield || 'Yield'} icon={<TrendingUp size={16} />} />
                        <TabButton active={activeTab === 'fertilizer'} onClick={() => setActiveTab('fertilizer')} label={ta?.tabs?.fertilizer || 'Fertilizer'} icon={<FlaskConical size={16} />} />
                        <TabButton active={activeTab === 'disease'} onClick={() => setActiveTab('disease')} label={ta?.tabs?.disease || 'Disease'} icon={<Bug size={16} />} />
                        <TabButton active={activeTab === 'expert'} onClick={() => setActiveTab('expert')} label="Agronomist Response" icon={<MessageCircle size={16} />} />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-slate-500 font-bold">{ta?.loading || 'Assembling Activity Logs...'}</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
                        {activeList.length > 0 ? (
                            activeList.map((record) => {
                                if (activeTab === 'soil') return <SoilHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('soil', record)} ta={ta} />;
                                if (activeTab === 'yield') return <YieldHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('yield', record)} ta={ta} />;
                                if (activeTab === 'fertilizer') return <FertilizerHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('fertilizer', record)} ta={ta} />;
                                if (activeTab === 'disease') return <DiseaseHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('disease', record)} ta={ta} />;
                                if (activeTab === 'expert') return <ExpertHistoryCard key={record._id} record={record} />;
                                return null;
                            })
                        ) : (
                            <EmptyState type={activeTab} ta={ta} />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const TabButton = React.memo(({ active, onClick, label, icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${active ? 'bg-emerald-100 text-emerald-700' : 'text-slate-500 hover:bg-slate-50'}`}
    >
        {icon}
        {label}
    </button>
));

const SoilHistoryCard = React.memo(({ record, onDownload, ta }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-emerald-200 transition-all group flex flex-col h-full animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Sprout size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString('en-GB')} · {new Date(record.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-1 leading-tight">{record.cropRecommended}</h3>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{ta?.soil?.recommended}</p>
 
        <div className="space-y-4 flex-grow">
            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-emerald-50/50 p-3 rounded-2xl">
                <div><div className="text-emerald-500 mb-1 font-black">N</div><span className="font-bold text-slate-700">{record.nitrogen}</span></div>
                <div className="border-x border-emerald-100"><div className="text-emerald-500 mb-1 font-black">P</div><span className="font-bold text-slate-700">{record.phosphorus}</span></div>
                <div><div className="text-emerald-500 mb-1 font-black">K</div><span className="font-bold text-slate-700">{record.potassium}</span></div>
            </div>
 
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs text-slate-600 font-medium">
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.soil?.temp}</span> <span className="font-bold text-slate-900">{record.temperature}°C</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.soil?.humidity}</span> <span className="font-bold text-slate-900">{record.humidity}%</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.soil?.ph}</span> <span className="font-bold text-slate-900">{record.ph}</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.soil?.rain}</span> <span className="font-bold text-slate-900">{record.rainfall}mm</span></div>
            </div>
        </div>

        <Button 
            onClick={onDownload} 
            variant="primary" 
            icon={Download}
            className="mt-8 w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
        >
            {ta?.download}
        </Button>
    </div>
));

const YieldHistoryCard = React.memo(({ record, onDownload, ta }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-blue-200 transition-all group flex flex-col h-full animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-blue-50 p-3 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <TrendingUp size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString('en-GB')} · {new Date(record.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        
        <h3 className="text-2xl font-black text-slate-800 mb-1 leading-tight">{Number(record.predictedYield || 0).toFixed(2)} Tons</h3>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{ta?.yield?.predicted || 'Predicted Yield'}</p>

        <div className="space-y-4 flex-grow">
            <div className="grid grid-cols-2 gap-2 text-center text-xs bg-blue-50/50 p-3 rounded-2xl">
                <div className="border-r border-blue-100">
                    <div className="text-blue-500 mb-1 font-black uppercase tracking-tighter">{ta?.yield?.crop || 'Crop'}</div>
                    <span className="font-bold text-slate-700 truncate block px-1">{record.crop || record.cropType}</span>
                </div>
                <div>
                    <div className="text-blue-500 mb-1 font-black uppercase tracking-tighter">{ta?.yield?.area || 'Area'}</div>
                    <span className="font-bold text-slate-700">{record.area} ha</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs text-slate-600 font-medium">
                <div className="flex justify-between border-b border-slate-50 pb-1">
                    <span>{ta?.yield?.season || 'Season'}</span> 
                    <span className="font-bold text-slate-900">{record.season}</span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-1">
                    <span>{ta?.yield?.year || 'Year'}</span> 
                    <span className="font-bold text-slate-900">{record.year}</span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-1 col-span-2">
                    <span>{ta?.yield?.location || 'Location'}</span> 
                    <span className="font-bold text-slate-900 truncate ml-2 text-right flex-1" title={`${record.district}, ${record.state}`}>
                        {record.district}, {record.state}
                    </span>
                </div>
            </div>
        </div>

        <Button 
            onClick={onDownload} 
            variant="primary" 
            icon={Download}
            className="mt-8 w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
        >
            {ta?.download}
        </Button>
    </div>
));

const FertilizerHistoryCard = React.memo(({ record, onDownload, ta }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-amber-200 transition-all group flex flex-col h-full animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-amber-50 p-3 rounded-2xl text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <FlaskConical size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString('en-GB')} · {new Date(record.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        <div className="mb-4">
            <h3 className="text-xl font-black text-slate-800 line-clamp-2 md:h-14 leading-tight">{record.fertilizerRecommended}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{ta?.fertilizer?.recommended}</p>
        </div>
 
        <div className="space-y-4 flex-grow">
            <div className="flex justify-between text-sm mb-2">
                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest">{record.cropType}</span>
                <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest">{record.soilType}</span>
            </div>
 
            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-amber-50/50 p-3 rounded-2xl">
                <div><div className="text-amber-500 mb-1 font-black">N</div><span className="font-bold text-slate-700">{record.nitrogen}</span></div>
                <div className="border-x border-amber-100"><div className="text-amber-500 mb-1 font-black">P</div><span className="font-bold text-slate-700">{record.phosphorus}</span></div>
                <div><div className="text-amber-500 mb-1 font-black">K</div><span className="font-bold text-slate-700">{record.potassium}</span></div>
            </div>
 
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs text-slate-600 font-medium">
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.soil?.temp}</span> <span className="font-bold text-slate-900">{record.temperature}°C</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.soil?.humidity}</span> <span className="font-bold text-slate-900">{record.humidity}%</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>{ta?.fertilizer?.moisture}</span> <span className="font-bold text-slate-900">{record.moisture}%</span></div>
            </div>
        </div>

        <Button 
            onClick={onDownload} 
            variant="primary" 
            icon={Download}
            className="mt-8 w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
        >
            {ta?.download}
        </Button>
    </div>
));

const DiseaseHistoryCard = React.memo(({ record, onDownload, ta }) => {
    const [showImage, setShowImage] = useState(false);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace(/\/api$/, '');
    const imageUrl = record.imagePath ? `${baseUrl}/${record.imagePath}` : null;
 
    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-50 hover:shadow-xl hover:border-red-200 transition-all group flex flex-col h-full animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-start mb-4">
                <div className="bg-red-50 p-3 rounded-2xl text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                    <Bug size={24} />
                </div>
                <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                    <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString('en-GB')} · {new Date(record.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>
 
            {imageUrl && (
                <div className="mb-4">
                    <button
                        onClick={() => setShowImage(!showImage)}
                        className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-all w-full justify-center py-3 bg-slate-50 rounded-2xl hover:bg-white border border-slate-100 hover:border-slate-200 hover:shadow-sm"
                    >
                        {showImage ? <EyeOff size={16} /> : <Eye size={16} />}
                        {showImage ? ta?.disease?.hideImg : ta?.disease?.showImg}
                    </button>
                    {showImage && (
                        <div className="mt-4 rounded-2xl overflow-hidden h-48 bg-slate-900 border border-slate-800 shadow-inner group-hover:scale-105 transition-transform duration-500">
                            <img
                                src={imageUrl}
                                alt={record.diseaseName}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        </div>
                    )}
                </div>
            )}
 
            <div className="mb-4 flex-grow">
                <h3 className="text-xl font-black text-red-600 break-words leading-tight">{record.diseaseName}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 mb-3">{ta?.disease?.title}</p>
                
                <div className="flex items-center gap-3 mt-4">
                    <div className="h-2 flex-grow bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                            style={{ width: `${record.confidence * 100}%` }}
                        />
                    </div>
                    <span className="text-xs font-black text-slate-500">{(record.confidence * 100).toFixed(1)}%</span>
                </div>
 
                {record.description ? (
                    <div className="mt-6 bg-slate-50 p-5 rounded-2xl text-sm text-slate-600 border border-slate-100">
                        <div className="font-black text-slate-900 mb-2 text-[10px] uppercase tracking-widest flex items-center gap-2">
                             <div className="w-1 h-3 bg-red-400 rounded-full" />
                             {ta?.disease?.treatment}
                        </div>
                        <div className="line-clamp-4 leading-relaxed font-medium">{record.description}</div>
                    </div>
                ) : (
                    <div className="mt-6 bg-slate-50/50 p-5 rounded-2xl text-xs text-slate-400 italic text-center border border-dashed border-slate-200">
                        {ta?.disease?.noTreatment}
                    </div>
                )}
            </div>

            <Button 
                onClick={onDownload} 
                variant="primary" 
                icon={Download}
                className="mt-8 w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
            >
                {ta?.download}
            </Button>
        </div>
    );
});

const ExpertHistoryCard = React.memo(({ record }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-emerald-200 transition-all group flex flex-col h-full animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-start mb-6">
            <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <MessageCircle size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString('en-GB')} · {new Date(record.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
        
        <div className="flex-grow flex flex-col gap-4">
            <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Your Question</span>
                <h3 className="text-lg font-black text-slate-800 leading-tight italic">"{record.question}"</h3>
            </div>
            
            <div className={`mt-auto p-4 rounded-2xl border ${record.answer ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-100 border-dashed'}`}>
                <div className="flex items-center gap-2 mb-2">
                    {record.answer ? <CheckCircle size={14} className="text-emerald-500" /> : <History size={14} className="text-slate-400" />}
                    <span className={`text-[10px] font-black uppercase tracking-widest ${record.answer ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {record.answer ? 'Expert Reply' : 'Status'}
                    </span>
                </div>
                {record.answer ? (
                    <p className="text-sm font-semibold text-emerald-900 leading-relaxed">{record.answer}</p>
                ) : (
                    <p className="text-sm font-medium text-slate-500 italic">Pending Agronomist Review...</p>
                )}
            </div>
        </div>
    </div>
));

const EmptyState = React.memo(({ type, ta }) => {
    let link = '/';
    if (type === 'soil') link = '/crop-advisor';
    if (type === 'yield') link = '/yield-predictor';
    if (type === 'fertilizer') link = '/fertilizer-advisor';
    if (type === 'disease') link = '/disease-detection';

    const typeLabel = type === 'soil' ? ta?.tabs?.crop :
                      type === 'yield' ? ta?.tabs?.yield :
                      type === 'fertilizer' ? ta?.tabs?.fertilizer :
                      type === 'expert' ? 'Agronomist Responses' :
                      ta?.tabs?.disease;

    return (
        <div className="col-span-full flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 animate-in fade-in zoom-in-95 duration-500">
            <div className="bg-slate-50 p-6 rounded-3xl text-slate-300 mb-6 group-hover:scale-110 transition-transform">
                <History size={48} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">
                {ta?.empty?.title?.replace('{type}', typeLabel) || `No ${typeLabel} History`}
            </h3>
            <p className="text-slate-500 mb-8 font-medium">{ta?.empty?.desc || 'No records found for this category.'}</p>
            <LinkButton to={link}>
                <div className="flex items-center gap-2">
                    <Plus size={18} />
                    {ta?.empty?.tryNow || 'Try Now'}
                </div>
            </LinkButton>
        </div>
    );
});

export default MyHistory;
