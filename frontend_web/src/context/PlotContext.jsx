import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthContext } from '../features/auth/context/AuthContext';
import plotService from '../services/plotService';

const PlotContext = createContext();

export const PlotProvider = ({ children }) => {
    const { user, token } = useContext(AuthContext);
    const [plots, setPlots] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedPlotId, setSelectedPlotId] = useState('');

    const fetchPlots = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await plotService.getPlots();
            if (res.data?.success) {
                setPlots(res.data.data);
            }
        } catch (err) {
            console.error("Plots fetch error:", err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchPlots();
        } else {
            setPlots([]);
            setSelectedPlotId('');
        }
    }, [token, fetchPlots]);

    const value = {
        plots,
        loading,
        selectedPlotId,
        setSelectedPlotId,
        refreshPlots: fetchPlots
    };

    return (
        <PlotContext.Provider value={value}>
            {children}
        </PlotContext.Provider>
    );
};

export const usePlotContext = () => {
    const context = useContext(PlotContext);
    if (!context) {
        throw new Error('usePlotContext must be used within a PlotProvider');
    }
    return context;
};

export default PlotContext;
