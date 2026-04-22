import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin, Twitter, Facebook, Instagram, Github, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const Footer = () => {
    const { translations } = useLanguage();
    const t = translations?.footer || {};
    const currentYear = new Date().getFullYear();

    const quickLinks = [
        { name: t.links?.dashboard || 'Dashboard', href: '/dashboard' },
        { name: t.links?.myPlots || 'My Plots', href: '/my-plots' },
        { name: t.links?.precisionFarming || 'Precision Farming', href: '/precision-farming' },
        { name: t.links?.marketInsights || 'Market Insights', href: '/market-insights' },
        { name: t.links?.analytics || 'Analytics', href: '/analytics' },
    ];

    const aiModules = [
        { name: t.links?.cropAdvisor || 'Crop Recommendation', href: '/crop-advisor' },
        { name: t.links?.yieldPredictor || 'Yield Prediction', href: '/yield-predictor' },
        { name: t.links?.fertilizerAdvisor || 'Fertilizer Logic', href: '/fertilizer-advisor' },
        { name: t.links?.diseaseDetection || 'Plant Disease CNN', href: '/disease-detection' },
    ];

    return (
        <footer className="bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 shadow-inner pt-16 pb-8 mt-20 relative overflow-hidden transition-colors">
            {/* Subtle background decoration */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-50 dark:bg-emerald-900/10 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-50 dark:bg-blue-900/10 rounded-full blur-3xl opacity-50 translate-y-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">

                    {/* Brand Section */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2">
                            <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-200">
                                <Leaf className="text-white" size={24} />
                            </div>
                            <div className="flex flex-col leading-tight">
                                <span className="text-xl font-black tracking-tight text-slate-800 dark:text-white">
                                    Krish<span className="text-emerald-600">Yantra</span>
                                </span>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                                    AI-Powered Farming
                                </span>
                            </div>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                            {t.description}
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-sm">
                                <Twitter size={18} />
                            </a>
                            <a href="https://github.com/vishesh2408/KrishYantra" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-sm">
                                <Github size={18} />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-sm">
                                <Instagram size={18} />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-sm">
                                <Facebook size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-slate-800 dark:text-white font-bold mb-6 text-lg">{t.quickLinks}</h3>
                        <ul className="space-y-4">
                            {quickLinks.map((item) => (
                                <li key={item.name}>
                                    <Link to={item.href} className="text-slate-500 dark:text-slate-400 hover:text-emerald-600 transition-colors flex items-center gap-2 group text-sm font-medium">
                                        <ChevronRight size={14} className="text-emerald-400 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* AI Engine Modules */}
                    <div>
                        <h3 className="text-slate-800 dark:text-white font-bold mb-6 text-lg">{t.aiModules}</h3>
                        <ul className="space-y-4">
                            {aiModules.map((item) => (
                                <li key={item.name}>
                                    <Link to={item.href} className="text-slate-500 dark:text-slate-400 hover:text-emerald-600 transition-colors flex items-center gap-2 group text-sm font-medium">
                                        <ChevronRight size={14} className="text-emerald-400 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-slate-800 dark:text-white font-bold mb-6 text-lg">{t.getInTouch}</h3>
                        <ul className="space-y-5">
                            <li className="flex items-start gap-3">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg text-emerald-600 mt-0.5">
                                    <MapPin size={18} />
                                </div>
                                <span className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-line">
                                    {t.address}
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg text-emerald-600">
                                    <Phone size={18} />
                                </div>
                                <span className="text-slate-500 dark:text-slate-400 text-sm">
                                    +91 9616265078
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg text-emerald-600">
                                    <Mail size={18} />
                                </div>
                                <span className="text-slate-500 dark:text-slate-400 text-sm">
                                    krishyantra2408@gmail.com
                                </span>
                            </li>
                        </ul>
                    </div>

                </div>

                <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                        &copy; {currentYear} KrishYantra. {t.rights}
                    </p>
                    <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm font-medium text-slate-500 dark:text-slate-400 justify-center">
                        <Link to="/privacy-policy" className="hover:text-emerald-600 transition-colors">{t.privacyPolicy}</Link>
                        <Link to="/terms-of-service" className="hover:text-emerald-600 transition-colors">{t.terms}</Link>
                        <Link to="/data-safety" className="hover:text-emerald-600 transition-colors">{t.dataSafety}</Link>
                        <Link to="/target-audience" className="hover:text-emerald-600 transition-colors">{t.targetAudience}</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
