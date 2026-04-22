import { createContext, useState, useContext, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, Bell } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type, duration }]);

        setTimeout(() => {
            removeToast(id);
        }, duration);
    }, [removeToast]);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-4 pointer-events-none md:min-w-[400px]">
                <AnimatePresence mode="popLayout">
                    {toasts.map(toast => (
                        <motion.div
                            key={toast.id}
                            layout
                            initial={{ opacity: 0, y: -20, scale: 0.95, filter: 'blur(10px)' }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)', transition: { duration: 0.2 } }}
                            className="pointer-events-auto relative group overflow-hidden"
                        >
                            <div className={`flex items-start gap-4 p-5 rounded-2xl shadow-2xl border backdrop-blur-xl transition-all duration-300
                                ${toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/10' : ''}
                                ${toast.type === 'error' || toast.type === 'warning' ? 'bg-rose-500/20 border-rose-500/30 shadow-rose-500/10' : ''}
                                ${toast.type === 'info' ? 'bg-blue-500/10 border-blue-500/20 shadow-blue-500/10' : ''}
                            `}>
                                {/* Gradient Background Filler */}
                                <div className={`absolute inset-0 opacity-5 pointer-events-none
                                    ${toast.type === 'success' ? 'bg-gradient-to-br from-emerald-500 to-teal-500' : ''}
                                    ${toast.type === 'error' || toast.type === 'warning' ? 'bg-gradient-to-br from-rose-500 to-pink-500' : ''}
                                    ${toast.type === 'info' ? 'bg-gradient-to-br from-blue-500 to-indigo-500' : ''}
                                 `} />

                                <div className={`p-2.5 rounded-xl flex-shrink-0
                                    ${toast.type === 'success' ? 'bg-emerald-500/20 text-emerald-500' : ''}
                                    ${toast.type === 'error' || toast.type === 'warning' ? 'bg-rose-500/20 text-rose-500' : ''}
                                    ${toast.type === 'info' ? 'bg-blue-500/20 text-blue-500' : ''}
                                `}>
                                    {toast.type === 'success' && <CheckCircle size={22} strokeWidth={2.5} />}
                                    {(toast.type === 'error' || toast.type === 'warning') && <AlertCircle size={22} strokeWidth={2.5} />}
                                    {toast.type === 'info' && <Info size={22} strokeWidth={2.5} />}
                                </div>

                                <div className="flex-1 pt-0.5">
                                    <h4 className={`text-[11px] font-black uppercase tracking-widest mb-1
                                        ${toast.type === 'success' ? 'text-emerald-500' : ''}
                                        ${toast.type === 'error' || toast.type === 'warning' ? 'text-rose-500' : ''}
                                        ${toast.type === 'info' ? 'text-blue-500' : ''}
                                    `}>
                                        {toast.type === 'error' || toast.type === 'warning' ? 'System Alert' : toast.type === 'success' ? 'Success' : 'Notification'}
                                    </h4>
                                    <p className="text-zinc-800 dark:text-zinc-200 text-sm font-bold leading-relaxed">
                                        {toast.message}
                                    </p>
                                </div>

                                <button 
                                    onClick={() => removeToast(toast.id)} 
                                    className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors group/close"
                                >
                                    <X size={18} className="text-zinc-400 group-hover/close:text-zinc-600 dark:group-hover/close:text-zinc-200" />
                                </button>

                                {/* Animated Progress Bar */}
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5 dark:bg-white/5">
                                    <motion.div 
                                        initial={{ width: "100%" }}
                                        animate={{ width: "0%" }}
                                        transition={{ duration: toast.duration / 1000, ease: "linear" }}
                                        className={`h-full
                                            ${toast.type === 'success' ? 'bg-emerald-500' : ''}
                                            ${toast.type === 'error' || toast.type === 'warning' ? 'bg-rose-500' : ''}
                                            ${toast.type === 'info' ? 'bg-blue-500' : ''}
                                        `}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => useContext(ToastContext);
