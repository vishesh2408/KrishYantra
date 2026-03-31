import React, { useState, useMemo, lazy, Suspense } from 'react';
import { Helmet } from 'react-helmet-async';
import { Droplets, Sprout, Globe, BarChart3, MapPin } from 'lucide-react';
import Hero from '../components/Hero';
import FeatureCard from '../components/FeatureCard';
import WeatherDashboard from '../components/WeatherDashboard';
import { useLanguage } from '../../../context/LanguageContext';

const JoinAgronomistModal = lazy(() => import('../../agronomist/components/JoinAgronomistModal'));

export default function Dashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { translations } = useLanguage();
    const t = translations?.dashboard || {};

    const features = useMemo(() => [
        { title: 'My Farm Plots', desc: 'Manage your farm fields, areas, and soil types for precision analysis', icon: <MapPin className="text-emerald-600" />, to: "/my-plots" },
        { title: t.cards?.iot?.title, desc: t.cards?.iot?.desc, icon: <Droplets className="text-blue-500" />, to: "/precision-farming" },
        { title: t.cards?.disease?.title, desc: t.cards?.disease?.desc, icon: <Sprout className="text-red-500" />, to: "/disease-detection" },
        { title: t.cards?.planning?.title, desc: t.cards?.planning?.desc, icon: <Sprout className="text-emerald-500" />, to: "/crop-advisor" },
        { title: t.cards?.market?.title, desc: t.cards?.market?.desc, icon: <Globe className="text-indigo-500" />, to: "/market-insights" },
        { title: 'Analytics & Insights', desc: 'View weather trends, yield predictions & soil health charts', icon: <BarChart3 className="text-violet-500" />, to: "/analytics" }
    ], [t]);

    return (
        <div className="min-h-screen bg-transparent font-sans selection:bg-emerald-100 selection:text-emerald-900">
            <Helmet>
                <title>KrishYantra | Smart Farming AI</title>
            </Helmet>
            <main>
                <Hero onJoinClick={() => setIsModalOpen(true)} />

                {/* Comprehensive Weather Dashboard */}
                <section className="max-w-7xl mx-auto px-6 pt-12">
                    <WeatherDashboard />
                </section>

                {/* Feature Cards */}
                <section className="py-12 max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
                        {features.map((item, i) => (
                            <FeatureCard
                                key={i}
                                title={item.title}
                                desc={item.desc}
                                icon={item.icon}
                                to={item.to}
                            />
                        ))}
                    </div>
                </section>

                {/* Sustainability & Mission Card */}
                <section className="pb-20 max-w-7xl mx-auto px-6">
                    <div className="bg-[#1E293B] rounded-[2rem] p-10 md:p-14 border border-slate-700 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full -mr-20 -mt-20 group-hover:bg-emerald-500/20 transition-all duration-700" />

                        <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
                            <div className="w-20 h-20 md:w-24 md:h-24 bg-emerald-600 rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-900/40 shrink-0 transform -rotate-6 group-hover:rotate-0 transition-transform duration-500">
                                <Globe className="w-10 h-10 md:w-12 md:h-12 text-white" />
                            </div>

                            <div className="flex-1">
                                <p className="text-emerald-500 font-black tracking-[0.2em] uppercase text-xs md:text-sm mb-4">{translations?.mission?.title || "Global Mission"}</p>
                                <h2 className="text-3xl md:text-4xl font-black text-white leading-tight mb-6">
                                    Pioneering <span className="text-emerald-400">{translations?.mission?.sustainable || "Sustainable"}</span> Agriculture
                                </h2>
                                <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-4xl font-medium mb-10">
                                    The <span className="text-white font-bold">{translations?.mission?.krishyantra || "KrishYantra"}</span> system represents a major leap toward a future where
                                    technology and agriculture coexist harmoniously to address <span className="text-emerald-400 font-bold underline decoration-emerald-500/30 underline-offset-8">{translations?.mission?.foodSecurity || "food security"}</span> and <span className="text-emerald-400 font-bold underline decoration-emerald-500/30 underline-offset-8">{translations?.mission?.sustainabilityChallenges || "sustainability challenges"}</span> worldwide.
                                </p>

                                <div className="grid md:grid-cols-3 gap-8">
                                    <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
                                        <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4">
                                            <Globe className="w-5 h-5 text-emerald-400" />
                                        </div>
                                        <h4 className="text-white font-black mb-2 tracking-tight uppercase text-sm">{translations?.mission?.pillars?.transparency?.title || "Transparency"}</h4>
                                        <p className="text-slate-400 text-sm leading-relaxed">{translations?.mission?.pillars?.transparency?.desc || "Verified government data sources and clear AI reasoning for every insight."}</p>
                                    </div>

                                    <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
                                        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4">
                                            <Droplets className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <h4 className="text-white font-black mb-2 tracking-tight uppercase text-sm">{translations?.mission?.pillars?.monitoring?.title || "Monitoring"}</h4>
                                        <p className="text-slate-400 text-sm leading-relaxed">{translations?.mission?.pillars?.monitoring?.desc || "24/7 satellite-derived soil health tracking and real-time climate telemetry."}</p>
                                    </div>

                                    <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
                                        <div className="w-10 h-10 bg-violet-500/20 rounded-xl flex items-center justify-center mb-4">
                                            <BarChart3 className="w-5 h-5 text-violet-400" />
                                        </div>
                                        <h4 className="text-white font-black mb-2 tracking-tight uppercase text-sm">{translations?.mission?.pillars?.planning?.title || "Strategic Planning"}</h4>
                                        <p className="text-slate-400 text-sm leading-relaxed">{translations?.mission?.pillars?.planning?.desc || "Advanced predictive modeling for crop rotation and irrigation cycles."}</p>
                                    </div>
                                </div>

                                <div className="mt-10 flex items-center gap-4">
                                    <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg shadow-emerald-900/20">
                                        {translations?.mission?.btn || "View System Integrity"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Suspense fallback={null}>
                {isModalOpen && <JoinAgronomistModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />}
            </Suspense>
        </div>
    );
}
