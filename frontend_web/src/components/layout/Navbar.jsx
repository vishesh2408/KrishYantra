import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import {
    Menu,
    X,
    Leaf,
    BarChart3,
    Sprout,
    TrendingUp,
    Droplets,
    Search,
    ArrowRight,
    LogOut,
    ShieldCheck,
    History,
    Microscope,
    FlaskConical,
    Settings,
    Globe,
    User,
    LogIn,
    UserPlus,
    Activity,
    MapPin,
    Moon,
    Sun,
    ChevronRight,
    LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuth from '../../features/auth/hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

// Common Component for Logo
const Logo = memo(({ onClick, isAgronomist }) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onClick}
        className="flex items-center gap-2 group cursor-pointer flex-shrink-0 mr-8"
    >
        <div className="relative">
            <div className="bg-emerald-600 p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-emerald-200">
                <Leaf className="text-white" size={24} />
            </div>
        </div>
        <div className="flex flex-col leading-tight">
            <span className="text-xl font-black tracking-tight text-slate-800 dark:text-white">
                Krish<span className="text-emerald-600 dark:text-emerald-400">Yantra</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {isAgronomist ? 'Agronomist Portal' : 'AI-Powered Farming'}
            </span>
        </div>
    </motion.div>
));

Logo.displayName = 'Logo';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { user, logout, loading } = useAuth();
    const { translations, toggleLanguage, language } = useLanguage();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const t = translations?.nav || {};

    const handleLogout = useCallback(() => {
        logout();
        navigate('/login');
        setIsOpen(false);
    }, [logout, navigate]);

    // Handle scroll effect for glassmorphism
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Role-based links memoized
    const navLinks = useMemo(() => {
        const farmerLinks = [
            { name: t.cropAdvisor, icon: <Sprout size={18} />, href: '/crop-advisor' },
            { name: t.yieldPredictor, icon: <TrendingUp size={18} />, href: '/yield-predictor' },
            { name: t.diseaseDetect, icon: <Microscope size={18} />, href: '/disease-detection' },
            { name: t.fertilizerPrediction, icon: <FlaskConical size={18} />, href: '/fertilizer-advisor' },
            {
                name: t.services,
                isDropdown: true,
                items: [
                    { name: t.precisionFarming, icon: <Droplets size={16} />, href: '/precision-farming' },
                    { name: t.marketInsights, icon: <BarChart3 size={16} />, href: '/market-insights' },
                    { name: t.myPlots, icon: <MapPin size={16} />, href: '/my-plots' },
                    { name: t.analytics, icon: <Activity size={16} />, href: '/analytics' },
                ]
            }
        ];

        // For logged in users, we now also use the dropdown to maintain consistency
        const authenticatedFarmerLinks = [
            { name: t.cropAdvisor, icon: <Sprout size={18} />, href: '/crop-advisor' },
            { name: t.yieldPredictor, icon: <TrendingUp size={18} />, href: '/yield-predictor' },
            { name: t.diseaseDetect, icon: <Microscope size={18} />, href: '/disease-detection' },
            { name: t.fertilizerPrediction, icon: <FlaskConical size={18} />, href: '/fertilizer-advisor' },
            {
                name: t.services,
                isDropdown: true,
                items: [
                    { name: t.precisionFarming, icon: <Droplets size={16} />, href: '/precision-farming' },
                    { name: t.marketInsights, icon: <BarChart3 size={16} />, href: '/market-insights' },
                    { name: t.myPlots, icon: <MapPin size={16} />, href: '/my-plots' },
                    { name: t.analytics, icon: <Activity size={16} />, href: '/analytics' },
                ]
            }
        ];

        const agronomistLinks = [
            { name: t.agronomistWorkspace || 'Agronomist Workspace', icon: <BarChart3 size={22} />, href: '/agronomist' },
        ];

        const adminLinks = [
            { name: t.adminDashboard || 'Admin Dashboard', icon: <ShieldCheck size={22} />, href: '/admin' },
        ];

        if (user?.role === 'agronomist') return agronomistLinks;
        if (user?.role === 'admin') return adminLinks;
        if (user) return authenticatedFarmerLinks;
        return farmerLinks;
    }, [user, t]);

    const handleLogoClick = useCallback(() => {
        if (user?.role === 'agronomist') navigate('/agronomist');
        else if (user?.role === 'admin') navigate('/admin');
        else navigate('/dashboard');
    }, [user?.role, navigate]);

    return (
        <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled
            ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-sm border-b border-slate-200/50 dark:border-slate-800/50 py-2 md:py-3'
            : 'bg-transparent py-4 md:py-6'
            }`}>
            <div className="w-full px-6 lg:px-8">
                <div className="flex justify-between items-center">

                    <Logo 
                        onClick={handleLogoClick} 
                        isAgronomist={user?.role === 'agronomist'} 
                    />

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-grow justify-center px-4">
                        {navLinks.map((link, idx) => (
                            <motion.div
                                key={link.name}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="relative group/nav"
                            >
                                {link.isDropdown ? (
                                    <>
                                        <button className="flex items-center gap-1 xl:gap-2 px-1.5 xl:px-3 py-2 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-bold transition-all rounded-xl hover:bg-emerald-50/50 dark:hover:bg-slate-800/50 relative group whitespace-nowrap text-xs xl:text-sm">
                                            <span className="text-emerald-500/50 group-hover:text-emerald-600 transition-colors">
                                                <LayoutGrid size={18} />
                                            </span>
                                            {link.name}
                                            <ChevronRight size={12} className="rotate-90 group-hover:text-emerald-600 transition-transform duration-300" />
                                        </button>

                                        {/* Modern Dropdown Menu */}
                                        <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 opacity-0 translate-y-2 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto transition-all duration-300 z-50">
                                            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 p-2 w-56">
                                                {link.items.map((subItem) => (
                                                    <Link
                                                        key={subItem.name}
                                                        to={subItem.href}
                                                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700/50 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-xl transition-all group/item"
                                                    >
                                                        <div className="text-emerald-500 group-hover/item:scale-110 transition-transform">
                                                            {subItem.icon}
                                                        </div>
                                                        {subItem.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <Link
                                        to={link.href}
                                        className="flex items-center gap-2 xl:gap-3 px-3 xl:px-4 py-2.5 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-bold transition-all rounded-xl hover:bg-emerald-50/50 dark:hover:bg-slate-800/50 relative group whitespace-nowrap text-sm xl:text-base"
                                    >
                                        <span className="text-emerald-500/50 group-hover:text-emerald-600 transition-colors">
                                            {link.icon}
                                        </span>
                                        {link.name}
                                        <motion.span
                                            className="absolute bottom-1 left-3 right-3 h-0.5 bg-emerald-600 rounded-full origin-left"
                                            initial={{ scaleX: 0 }}
                                            whileHover={{ scaleX: 1 }}
                                        />
                                    </Link>
                                )}
                            </motion.div>
                        ))}
                    </div>

                    {/* Desktop Actions */}
                    <div className="hidden lg:flex items-center gap-1 xl:gap-4 ml-auto flex-shrink-0">
                        {user ? (
                            <>
                                <div className="relative">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                                        className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-slate-800 border-2 border-emerald-200 dark:border-slate-600 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-lg shadow-sm hover:shadow-md transition-all overflow-hidden"
                                    >
                                        {user?.photo && user.photo !== 'no-photo.jpg' ? (
                                            <img 
                                                src={user.photo} 
                                                alt={user.name} 
                                                referrerPolicy="no-referrer"
                                                crossOrigin="anonymous"
                                                className="w-full h-full object-cover rounded-full" 
                                            />
                                        ) : (
                                            user?.name?.charAt(0)
                                        )}
                                    </motion.button>

                                    <AnimatePresence>
                                        {isProfileOpen && (
                                            <>
                                                <div
                                                    className="fixed inset-0 z-10"
                                                    onClick={() => setIsProfileOpen(false)}
                                                />
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 p-2 z-20 origin-top-right"
                                                >
                                                    <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700/50 mb-2">
                                                        <p className="text-sm font-bold text-slate-800 dark:text-white">{user?.name}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role}</p>
                                                    </div>

                                                    <button
                                                        onClick={() => {
                                                            setIsProfileOpen(false);
                                                            navigate('/profile');
                                                        }}
                                                        className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-emerald-600 rounded-xl transition-colors mb-1"
                                                    >
                                                        <User size={16} />
                                                        {t.profile}
                                                    </button>

                                                    {user?.role !== 'admin' && user?.role !== 'agronomist' && (
                                                        <button
                                                            onClick={() => {
                                                                setIsProfileOpen(false);
                                                                navigate('/history');
                                                            }}
                                                            className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-emerald-600 rounded-xl transition-colors mb-1"
                                                        >
                                                            <History size={16} />
                                                            {t.myActivity}
                                                        </button>
                                                    )}

                                                     <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleTheme();
                                                        }}
                                                        className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-emerald-600 rounded-xl transition-colors mb-1"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            {isDark ? <Sun size={16} /> : <Moon size={16} />}
                                                            {isDark ? t.lightMode : t.darkMode}
                                                        </div>
                                                    </button>

                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleLanguage();
                                                        }}
                                                        className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-emerald-600 rounded-xl transition-colors mb-1"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Globe size={16} />
                                                            {language === 'en' ? 'हिन्दी (Hindi)' : 'English'}
                                                        </div>
                                                    </button>

                                                    <button
                                                        onClick={() => {
                                                            setIsProfileOpen(false);
                                                            navigate('/settings');
                                                        }}
                                                        className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-emerald-600 rounded-xl transition-colors mb-1"
                                                    >
                                                        <Settings size={16} />
                                                        {t.settings}
                                                    </button>

                                                    <button
                                                        onClick={handleLogout}
                                                        className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-colors"
                                                    >
                                                        <LogOut size={16} />
                                                        {t.logout}
                                                    </button>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </>
                        ) : loading ? (
                            <div className="flex items-center gap-3 px-4">
                                <div className="w-20 h-4 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
                                <div className="w-24 h-10 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl" />
                            </div>
                        ) : (
                            <>
                                <button
                                    onClick={() => navigate('/login')}
                                    className="px-4 py-2 text-slate-600 font-bold hover:text-emerald-600 transition-colors text-sm"
                                >
                                    {t.login}
                                </button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/register')}
                                    className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-colors"
                                >
                                    {t.join}
                                </motion.button>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button  */}
                    <div className="lg:hidden flex items-center gap-4 ml-auto">
                        {user && (
                            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-xs border border-emerald-200 overflow-hidden">
                                {user?.photo && user.photo !== 'no-photo.jpg' ? (
                                    <img src={user.photo} alt={user.name} referrerPolicy="no-referrer" crossOrigin="anonymous" className="w-full h-full object-cover" />
                                ) : (
                                    user?.name?.charAt(0)
                                )}
                            </div>
                        )}
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className={`p-2 rounded-xl transition-colors ${isOpen ? 'bg-emerald-100 text-emerald-600' : 'text-slate-600'}`}
                        >
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm lg:hidden z-[55]"
                        />

                        {/* Menu Panel */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed right-0 top-0 h-full w-[85%] max-w-sm bg-white shadow-2xl lg:hidden p-6 z-[60] flex flex-col overflow-y-auto"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex items-center gap-2 text-emerald-600">
                                    <Leaf className="text-emerald-600" size={24} />
                                    <span className="text-xl font-bold text-slate-800">KrishYantra</span>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-lg">
                                    <X size={20} />
                                </button>
                            </div>

                            {user ? (
                                <>
                                    <button
                                        onClick={() => setMobileProfileOpen(!mobileProfileOpen)}
                                        className="w-full mb-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-left"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-800 font-bold overflow-hidden">
                                                    {user?.photo && user.photo !== 'no-photo.jpg' ? (
                                                        <img src={user.photo} alt={user.name} referrerPolicy="no-referrer" crossOrigin="anonymous" className="w-full h-full object-cover" />
                                                    ) : (
                                                        user?.name?.charAt(0)
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-lg leading-tight">{user?.name}</p>
                                                    <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider">{user?.role}</p>
                                                </div>
                                            </div>
                                            <ChevronRight size={18} className={`text-slate-400 transition-transform duration-200 ${mobileProfileOpen ? 'rotate-90' : ''}`} />
                                        </div>
                                    </button>

                                    {mobileProfileOpen && (
                                        <div className="space-y-1 pl-2 mb-4">
                                            <Link
                                                to="/profile"
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center gap-3 p-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors font-medium"
                                            >
                                                <User size={18} /> {t.profile}
                                            </Link>
                                            {user?.role !== 'admin' && user?.role !== 'agronomist' && (
                                                <Link
                                                    to="/history"
                                                    onClick={() => setIsOpen(false)}
                                                    className="flex items-center gap-3 p-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors font-medium"
                                                >
                                                    <History size={18} /> {t.myActivity}
                                                </Link>
                                            )}
                                            <button
                                                onClick={(e) => { e.stopPropagation(); toggleTheme(); }}
                                                className="flex items-center justify-between w-full p-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors font-medium"
                                            >
                                                <div className="flex items-center gap-3">
                                                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                                                    {isDark ? t.lightMode : t.darkMode}
                                                </div>
                                            </button>
                                            <Link
                                                to="/settings"
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center gap-3 p-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors font-medium"
                                            >
                                                <Settings size={18} /> {t.settings}
                                            </Link>
                                        </div>
                                    )}

                                    <div className="h-px bg-slate-100 mb-6" />
                                </>
                            ) : loading ? (
                                <div className="mb-8 grid grid-cols-2 gap-3">
                                    <div className="h-12 bg-slate-50 animate-pulse rounded-xl" />
                                    <div className="h-12 bg-slate-50 animate-pulse rounded-xl" />
                                </div>
                            ) : (
                                <div className="mb-8 grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => { navigate('/login'); setIsOpen(false); }}
                                        className="flex items-center justify-center gap-2 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm"
                                    >
                                        <LogIn size={16} /> {t.login}
                                    </button>
                                    <button
                                        onClick={() => { navigate('/register'); setIsOpen(false); }}
                                        className="flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-emerald-200 shadow-lg"
                                    >
                                        <UserPlus size={16} /> {t.join}
                                    </button>
                                </div>
                            )}

                            <nav className="space-y-2 flex-grow">
                                <div className="flex items-center justify-between px-2 mb-4">
                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.menuLabel}</p>
                                     <button 
                                        onClick={(e) => { e.stopPropagation(); toggleLanguage(); }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase border border-emerald-100 shadow-sm transition-all active:scale-95"
                                     >
                                         <Globe size={12} />
                                         {language === 'en' ? 'हिन्दी' : 'English'}
                                     </button>
                                </div>
                                {navLinks.map((link) => (
                                    <React.Fragment key={link.name}>
                                        {link.isDropdown ? (
                                            <div className="space-y-1">
                                                <p className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-4 mb-1">{link.name}</p>
                                                {link.items.map((subItem) => (
                                                    <Link
                                                        key={subItem.name}
                                                        to={subItem.href}
                                                        onClick={() => setIsOpen(false)}
                                                        className="flex items-center justify-between p-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all group"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="bg-slate-50 p-2 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all text-emerald-600">
                                                                {subItem.icon}
                                                            </div>
                                                            <span className="font-bold">{subItem.name}</span>
                                                        </div>
                                                        <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
                                                    </Link>
                                                ))}
                                            </div>
                                        ) : (
                                            <Link
                                                to={link.href}
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center justify-between p-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all group"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-slate-50 p-2 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all text-emerald-600">
                                                        {link.icon}
                                                    </div>
                                                    <span className="font-bold">{link.name}</span>
                                                </div>
                                                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
                                            </Link>
                                        )}
                                    </React.Fragment>
                                ))}
                            </nav>

                            {user && (
                                <div className="mt-8 pt-6 border-t border-slate-100">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center gap-2 py-3 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl font-bold transition-all"
                                    >
                                        <LogOut size={18} /> {t.logout}
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
