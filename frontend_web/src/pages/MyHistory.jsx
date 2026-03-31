import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../services/apiClient';
import { Helmet } from 'react-helmet-async';
import { History, Sprout, TrendingUp, Calendar, MapPin, Bug, FlaskConical, AlertTriangle, Eye, EyeOff, Download } from 'lucide-react';
import useAuth from '../features/auth/hooks/useAuth';
import { Link } from 'react-router-dom';
import { usePdf } from '../context/PdfContext';
import Button from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';

// Simple Button wrapper if common/Button is not fit for 'Link' usage or we want specific styling
const LinkButton = ({ to, children }) => (
    <Link to={to} className="inline-flex items-center justify-center px-5 py-2 border border-transparent text-base font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700">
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
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('soil');
    const { downloadReport } = usePdf();

    const t = translations?.nav || {};
    const tf = translations?.forms?.common || {};
    const tp = translations?.precision || {};

    const handleDownloadHistory = useCallback(async (type, record) => {
        // Map history record to downloadReport format
        let reportData = {};
        let reportType = type;

        if (type === 'soil') {
            reportData = {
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

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [soilRes, yieldRes, fertRes, diseaseRes] = await Promise.all([
                    api.get('/soil'),
                    api.get('/yield'),
                    api.get('/ai/fertilizer-history'),
                    api.get('/ai/disease-history')
                ]);

                if (soilRes.data.success) setSoilHistory(soilRes.data.data);
                if (yieldRes.data.success) setYieldHistory(yieldRes.data.data);
                if (fertRes.data.success) setFertilizerHistory(fertRes.data.data);
                if (diseaseRes.data.success) setDiseaseHistory(diseaseRes.data.data);

            } catch (err) {
                console.error("Failed to fetch history", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    const activeList = useMemo(() => {
        switch (activeTab) {
            case 'soil': return soilHistory;
            case 'yield': return yieldHistory;
            case 'fertilizer': return fertilizerHistory;
            case 'disease': return diseaseHistory;
            default: return [];
        }
    }, [activeTab, soilHistory, yieldHistory, fertilizerHistory, diseaseHistory]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6">
            <Helmet>
                <title>My Activity | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t.myActivity || 'My Activity'}</h1>
                        <p className="text-slate-600">{translations?.dashboard?.cards?.activity?.desc || 'Track your farming history and AI predictions.'}</p>
                    </div>

                    <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                        <TabButton active={activeTab === 'soil'} onClick={() => setActiveTab('soil')} label={translations?.aiTools?.tabs?.crop || 'Crops'} icon={<Sprout size={16} />} />
                        <TabButton active={activeTab === 'yield'} onClick={() => setActiveTab('yield')} label={translations?.aiTools?.tabs?.yield || 'Yield'} icon={<TrendingUp size={16} />} />
                        <TabButton active={activeTab === 'fertilizer'} onClick={() => setActiveTab('fertilizer')} label={translations?.aiTools?.tabs?.fertilizer || 'Fertilizer'} icon={<FlaskConical size={16} />} />
                        <TabButton active={activeTab === 'disease'} onClick={() => setActiveTab('disease')} label={translations?.aiTools?.tabs?.disease || 'Disease'} icon={<Bug size={16} />} />
                    </div>
                </div>

                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-64 bg-white rounded-3xl animate-pulse shadow-sm" />
                        ))}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activeList.length > 0 ? (
                            activeList.map((record) => {
                                if (activeTab === 'soil') return <SoilHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('soil', record)} />;
                                if (activeTab === 'yield') return <YieldHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('yield', record)} />;
                                if (activeTab === 'fertilizer') return <FertilizerHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('fertilizer', record)} />;
                                if (activeTab === 'disease') return <DiseaseHistoryCard key={record._id} record={record} onDownload={() => handleDownloadHistory('disease', record)} />;
                                return null;
                            })
                        ) : (
                            <EmptyState type={activeTab} />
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

const SoilHistoryCard = React.memo(({ record, onDownload }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Sprout size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString()}
            </div>
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-1">{record.cropRecommended}</h3>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Recommended Crop</p>
 
        <div className="space-y-3 flex-grow">
            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-emerald-50/50 p-3 rounded-xl">
                <div><div className="text-emerald-400 mb-1 font-bold">N</div><span className="font-bold text-slate-700">{record.nitrogen}</span></div>
                <div className="border-x border-emerald-100"><div className="text-emerald-400 mb-1 font-bold">P</div><span className="font-bold text-slate-700">{record.phosphorus}</span></div>
                <div><div className="text-emerald-400 mb-1 font-bold">K</div><span className="font-bold text-slate-700">{record.potassium}</span></div>
            </div>
 
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-600">
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>Temp:</span> <span className="font-bold">{record.temperature}°C</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>Humidity:</span> <span className="font-bold">{record.humidity}%</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>pH:</span> <span className="font-bold">{record.ph}</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>Rain:</span> <span className="font-bold">{record.rainfall}mm</span></div>
            </div>
        </div>

        <Button 
            onClick={onDownload} 
            variant="primary" 
            icon={Download}
            className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-700/20 transition-all active:scale-95"
        >
            Download Report
        </Button>
    </div>
));

const YieldHistoryCard = React.memo(({ record, onDownload }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-blue-50 p-3 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <TrendingUp size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString()}
            </div>
        </div>
        <div className="mb-4">
            <h3 className="text-2xl font-black text-slate-800">{record.predictedYield} Tons</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Predicted Yield</p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl flex-grow">
            <div className="flex justify-between">
                <span>Crop:</span>
                <span className="font-bold">{record.crop || record.cropType}</span>
            </div>
            <div className="flex justify-between">
                <span>Location:</span>
                <span className="font-bold truncate max-w-[150px]" title={`${record.district}, ${record.state}`}>
                    {record.district}, {record.state}
                </span>
            </div>
            <div className="flex justify-between">
                <span>Season:</span>
                <span className="font-bold">{record.season} ({record.year})</span>
            </div>
            <div className="flex justify-between">
                <span>Area:</span>
                <span className="font-bold">{record.area} ha</span>
            </div>
        </div>

        <Button 
            onClick={onDownload} 
            variant="primary" 
            icon={Download}
            className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-700/20 transition-all active:scale-95"
        >
            Download Report
        </Button>
    </div>
));

const FertilizerHistoryCard = React.memo(({ record, onDownload }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-amber-50 p-3 rounded-2xl text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <FlaskConical size={24} />
            </div>
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString()}
            </div>
        </div>
        <div className="mb-4">
            <h3 className="text-lg font-black text-slate-800 line-clamp-2">{record.fertilizerRecommended}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Recommended Fertilizer</p>
        </div>
 
        <div className="space-y-3 flex-grow">
            <div className="flex justify-between text-sm mb-2">
                <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-md text-xs font-bold">{record.cropType}</span>
                <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md text-xs font-bold">{record.soilType}</span>
            </div>
 
            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-amber-50/50 p-3 rounded-xl">
                <div><div className="text-amber-400 mb-1 font-bold">N</div><span className="font-bold text-slate-700">{record.nitrogen}</span></div>
                <div className="border-x border-amber-100"><div className="text-amber-400 mb-1 font-bold">P</div><span className="font-bold text-slate-700">{record.phosphorus}</span></div>
                <div><div className="text-amber-400 mb-1 font-bold">K</div><span className="font-bold text-slate-700">{record.potassium}</span></div>
            </div>
 
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-600">
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>Temp:</span> <span className="font-bold">{record.temperature}°C</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>Humidity:</span> <span className="font-bold">{record.humidity}%</span></div>
                <div className="flex justify-between border-b border-slate-50 pb-1"><span>Moisture:</span> <span className="font-bold">{record.moisture}%</span></div>
            </div>
        </div>

        <Button 
            onClick={onDownload} 
            variant="primary" 
            icon={Download}
            className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-700/20 transition-all active:scale-95"
        >
            Download Report
        </Button>
    </div>
));

const DiseaseHistoryCard = React.memo(({ record, onDownload }) => {
    const [showImage, setShowImage] = useState(false);
    // Determine image URL
    // Assuming backend serves uploads at http://backend:5000/uploads
    // VITE_API_URL is typically http://localhost:5000/api
    // So we strip '/api' and append '/' + record.imagePath
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace(/\/api$/, '');
    const imageUrl = record.imagePath ? `${baseUrl}/${record.imagePath}` : null;
 
    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-50 hover:shadow-md transition-all group flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
                <div className="bg-red-50 p-3 rounded-2xl text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                    <Bug size={24} />
                </div>
                <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
                    <Calendar size={12} /> {new Date(record.createdAt).toLocaleDateString()}
                </div>
            </div>
 
            {imageUrl && (
                <div className="mb-4">
                    <button
                        onClick={() => setShowImage(!showImage)}
                        className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors w-full justify-center py-2 bg-slate-50 rounded-xl hover:bg-slate-100 border border-slate-100"
                    >
                        {showImage ? <EyeOff size={14} /> : <Eye size={14} />}
                        {showImage ? 'Hide Image' : 'Show Image'}
                    </button>
                    {showImage && (
                        <div className="mt-3 rounded-xl overflow-hidden h-48 bg-slate-100 border border-slate-100">
                            <img
                                src={imageUrl}
                                alt={record.diseaseName}
                                className="w-full h-full object-contain"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        </div>
                    )}
                </div>
            )}
 
            <div className="mb-4 flex-grow">
                <h3 className="text-xl font-black text-red-600 break-words">{record.diseaseName}</h3>
                <div className="flex items-center gap-2 mt-2">
                    <div className="h-2 flex-grow bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-red-500 rounded-full"
                            style={{ width: `${record.confidence * 100}%` }}
                        />
                    </div>
                    <span className="text-xs font-bold text-slate-500">{(record.confidence * 100).toFixed(1)}%</span>
                </div>
 
                {record.description ? (
                    <div className="mt-4 bg-slate-50 p-4 rounded-xl text-sm text-slate-600">
                        <p className="font-bold text-slate-800 mb-1 text-xs uppercase tracking-wider">Treatment</p>
                        <div className="line-clamp-3">{record.description}</div>
                    </div>
                ) : (
                    <div className="mt-4 bg-slate-50 p-4 rounded-xl text-xs text-slate-400 italic text-center">
                        No treatment info available
                    </div>
                )}
            </div>

            <Button 
                onClick={onDownload} 
                variant="primary" 
                icon={Download}
                className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-700/20 transition-all active:scale-95"
            >
                Download Report
            </Button>
        </div>
    );
});

const EmptyState = React.memo(({ type }) => {
    let link = '/';
    if (type === 'soil') link = '/crop-advisor';
    if (type === 'yield') link = '/yield-predictor';
    if (type === 'fertilizer') link = '/fertilizer-advisor';
    if (type === 'disease') link = '/disease-detection';

    return (
        <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-slate-50 p-4 rounded-full text-slate-400 mb-4">
                <History size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No {type} History</h3>
            <p className="text-slate-500 mb-6">No records found for this category.</p>
            <LinkButton to={link}>
                Try Now
            </LinkButton>
        </div>
    );
});

export default MyHistory;
