import React from 'react';
import { Brain, Sprout, TrendingUp, ShieldAlert, CheckCircle2, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const Capabilities = () => {
    const sections = [
        {
            title: "Crop Advisor & Fertilizer Planner",
            icon: <Sprout className="text-emerald-500" size={32} />,
            description: "Advanced NPK-based recommendation engine for optimal soil health and crop selection.",
            crops: ["Apple", "Banana", "Blackgram", "Chickpea", "Coconut", "Coffee", "Cotton", "Grapes", "Jute", "Kidneybeans", "Lentil", "Maize", "Mango", "Mothbeans", "Mungbean", "Muskmelon", "Orange", "Papaya", "Pigeonpeas", "Pomegranate", "Rice", "Watermelon"],
            color: "emerald"
        },
        {
            title: "Disease Detection (Vision AI)",
            icon: <ShieldAlert className="text-rose-500" size={32} />,
            description: "Deep-learning models trained to identify specific leaf pathologies and health status.",
            crops: ["Corn (Maize)", "Potato", "Rice", "Sugarcane", "Wheat"],
            additionalInfo: "Supports various blights, rusts, and healthy leaf verification for these specific crops.",
            color: "rose"
        },
        {
            title: "Yield Predictor (Regional Analysis)",
            icon: <TrendingUp className="text-blue-500" size={32} />,
            description: "Geospatial and seasonal analysis covering the vast majority of Indian agriculture.",
            crops: ["Rice", "Wheat", "Maize", "Sugarcane", "Cotton", "Potato", "Onion", "Gram", "Groundnut", "Jowar", "Bajra", "Ragi", "Barley", "Tobacco", "Soyabean", "Sunflower", "Rapeseed & Mustard", "Cashewnut", "Arecanut", "Cardamom", "Coriander", "Garlic", "Ginger", "Turmeric", "Banana", "Mango", "Orange", "Papaya", "Apple", "Grapes", "and 70+ other local varieties..."],
            color: "blue"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-20 font-sans selection:bg-emerald-500/30">
            <div className="max-w-6xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-20 relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-slate-100 mb-6"
                    >
                        <Brain size={18} className="text-emerald-500" />
                        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Intelligence Coverage</span>
                    </motion.div>
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight mb-6"
                    >
                        AI Capabilities & <span className="text-emerald-600">Crop Support</span>
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="max-w-2xl mx-auto text-lg text-slate-500 font-medium leading-relaxed"
                    >
                        KrishYantra uses specialized machine learning models for different agricultural needs. 
                        Below is the current list of crops and services supported by our intelligence engine.
                    </motion.p>
                </div>

                {/* Capability Grid */}
                <div className="grid grid-cols-1 gap-8">
                    {sections.map((section, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="bg-white rounded-[3rem] border border-slate-100 shadow-sm p-8 md:p-12 relative overflow-hidden group"
                        >
                            <div className="absolute top-0 right-0 w-96 h-96 bg-slate-50 rounded-full blur-3xl opacity-50 translate-x-1/3 -translate-y-1/3 pointer-events-none group-hover:bg-emerald-50 transition-colors duration-700" />
                            
                            <div className="relative z-10">
                                <div className="flex flex-col md:flex-row md:items-center gap-8 mb-12">
                                    <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-500 ${
                                        section.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 
                                        section.color === 'rose' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                                    }`}>
                                        {section.icon}
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black text-slate-900 mb-2">{section.title}</h2>
                                        <p className="text-slate-500 font-medium">{section.description}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                                    <div className="lg:col-span-1">
                                        <div className="flex items-center gap-2 mb-4">
                                            <CheckCircle2 size={18} className="text-emerald-500" />
                                            <span className="text-sm font-black uppercase tracking-widest text-slate-400">Supported Species</span>
                                        </div>
                                        <p className="text-xs text-slate-400 font-bold leading-relaxed italic">
                                            Our models are continuously learning. More crops are added every month through seasonal dataset updates.
                                        </p>
                                        {section.additionalInfo && (
                                            <div className="mt-6 flex gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                <Info size={16} className="text-slate-400 shrink-0" />
                                                <p className="text-xs text-slate-500 font-medium">{section.additionalInfo}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="lg:col-span-3">
                                        <div className="flex flex-wrap gap-2 md:gap-3">
                                            {section.crops.map((crop, cidx) => (
                                                <div 
                                                    key={cidx} 
                                                    className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 border ${
                                                        section.color === 'emerald' ? 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-500 hover:text-white' :
                                                        section.color === 'rose' ? 'bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-500 hover:text-white' :
                                                        'bg-blue-50 border-blue-100 text-blue-700 hover:bg-blue-500 hover:text-white'
                                                    }`}
                                                >
                                                    {crop}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom Notice */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="mt-16 text-center"
                >
                    <div className="w-16 h-1 mx-auto bg-slate-200 rounded-full mb-8" />
                    <p className="text-sm text-slate-400 font-medium">
                        © {new Date().getFullYear()} KrishYantra Intelligence. Data accuracy subject to regional variance and model confidence scores.
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Capabilities;
