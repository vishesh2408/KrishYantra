import React from 'react';
import { usePlotContext } from '../../context/PlotContext';
import { MapPin, CheckCircle } from 'lucide-react';

const PlotSelector = ({ onSelect }) => {
    const { plots, selectedPlotId, setSelectedPlotId } = usePlotContext();

    const handleSelect = (id) => {
        setSelectedPlotId(id);
        if (onSelect) onSelect(id);
    };

    return (
        <div className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-inner">
            <h4 className="text-xs font-black text-slate-400 uppercase mb-3 tracking-widest flex items-center gap-2">
                <MapPin size={14} className="text-emerald-500" />
                Select Farm Plot (Optional)
            </h4>
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => handleSelect('')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                        !selectedPlotId 
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-200' 
                        : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50'
                    }`}
                >
                    General (No Plot)
                </button>
                {plots.map(plot => (
                    <button
                        key={plot._id}
                        onClick={() => handleSelect(plot._id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border flex items-center gap-2 ${
                            selectedPlotId === plot._id 
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-200' 
                            : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50'
                        }`}
                    >
                        {plot.name}
                        {selectedPlotId === plot._id && <CheckCircle size={12} />}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default PlotSelector;
