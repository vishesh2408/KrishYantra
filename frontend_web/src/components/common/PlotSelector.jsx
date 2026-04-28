import React, { useState, useRef, useEffect } from 'react';
import { usePlotContext } from '../../context/PlotContext';
import { MapPin, ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PlotSelector = ({ onSelect }) => {
    const { plots, selectedPlotId, setSelectedPlotId } = usePlotContext();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedPlot = plots.find(p => p._id === selectedPlotId);

    const handleSelect = (id) => {
        setSelectedPlotId(id);
        if (onSelect) onSelect(id);
        setIsOpen(false);
    };

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full md:w-72 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-4 rounded-3xl border transition-all duration-300 flex items-center gap-4 group ${
                    isOpen 
                    ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' 
                    : 'border-slate-100 dark:border-slate-700 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800'
                }`}
            >
                <div className={`p-2.5 rounded-2xl transition-colors duration-300 ${
                    isOpen ? 'bg-emerald-500 text-white' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
                }`}>
                    <MapPin size={18} />
                </div>
                
                <div className="flex-grow text-left">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Farm Plot</p>
                    <p className="text-sm font-black text-slate-800 dark:text-slate-200 truncate">
                        {selectedPlot ? selectedPlot.name : 'General (No Plot)'}
                    </p>
                </div>

                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "circOut" }}
                    className="text-slate-300 group-hover:text-emerald-500"
                >
                    <ChevronDown size={20} />
                </motion.div>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 5, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-50 top-full left-0 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-100 dark:border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden py-3"
                    >
                        <div className="max-h-64 overflow-y-auto custom-scrollbar">
                            <button
                                onClick={() => handleSelect('')}
                                className={`w-full px-6 py-4 flex items-center justify-between text-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                                    !selectedPlotId ? 'text-emerald-600 font-black' : 'text-slate-500 dark:text-slate-400 font-bold'
                                }`}
                            >
                                <span>General (No Plot)</span>
                                {!selectedPlotId && <Check size={16} />}
                            </button>

                            <div className="h-px bg-slate-50 dark:bg-slate-800 mx-4 my-1" />

                            {plots.map(plot => (
                                <button
                                    key={plot._id}
                                    onClick={() => handleSelect(plot._id)}
                                    className={`w-full px-6 py-4 flex items-center justify-between text-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                                        selectedPlotId === plot._id ? 'text-emerald-600 font-black' : 'text-slate-600 dark:text-slate-300 font-bold'
                                    }`}
                                >
                                    <div className="flex flex-col items-start">
                                        <span>{plot.name}</span>
                                        <span className="text-[10px] opacity-60 font-medium uppercase tracking-tighter">{plot.area} Hectares • {plot.primaryCrop || 'Generic'}</span>
                                    </div>
                                    {selectedPlotId === plot._id && <Check size={16} />}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PlotSelector;
