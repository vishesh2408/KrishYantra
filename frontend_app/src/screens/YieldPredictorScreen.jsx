import React, { useState, useContext, useCallback, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthContext from '../features/auth/context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePlotContext } from '../context/PlotContext';
import { API_URL } from '../config';
import { TrendingUp, Scale, Sprout, CheckCircle, ChevronLeft, MapPin, Calendar, Layers, Download } from 'lucide-react-native';
import { usePdf } from '../context/PdfContext';
import { useToast } from '../context/ToastContext';
import tw from 'twrnc';
import Dropdown from '../components/common/Dropdown';
import PlotDropdown from '../components/common/PlotDropdown';
import InputGroup from '../components/common/InputGroup';

import { useLanguage } from '../context/LanguageContext';

const YieldPredictorScreen = ({ navigation, route }) => {
    const isTab = route.name === 'YieldPredictorTab';

    // 1. Context & Theme Hooks
    const { token } = useContext(AuthContext);
    const { plots, selectedPlotId } = usePlotContext();
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { downloadReport } = usePdf();
    const { translations } = useLanguage();
    const t = useMemo(() => translations?.yieldPredictor || {}, [translations]);

    // 2. State Hooks
    const [loading, setLoading] = useState(false);
    const [fetchingOptions, setFetchingOptions] = useState(true);
    const [result, setResult] = useState(null);
    const [options, setOptions] = useState({
        states: [],
        districts: [],
        seasons: [],
        crops: []
    });
    const [formData, setFormData] = useState({
        state: '',
        district: '',
        year: new Date().getFullYear().toString(),
        season: '',
        crop: '',
        area: ''
    });

    const handleReset = useCallback(() => {
        setFormData({
            state: '',
            district: '',
            year: new Date().getFullYear().toString(),
            season: '',
            crop: '',
            area: ''
        });
        setResult(null);
    }, []);

    const handlePlotSelect = useCallback((plotId) => {
        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot) {
                setFormData(prev => ({
                    ...prev,
                    area: plot.yield?.area?.toString() || plot.area.toString(),
                    crop: plot.yield?.crop || plot.primaryCrop || prev.crop,
                    state: plot.yield?.state || prev.state,
                    district: plot.yield?.district || prev.district,
                    season: plot.yield?.season || prev.season,
                    year: plot.yield?.year?.toString() || prev.year
                }));
            }
        }
    }, [plots]);

    useEffect(() => {
        const fetchOptions = async () => {
            try {
                const response = await fetch(`${API_URL}/ai/yield-options`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const res = await response.json();

                if (res.success && res.data) {
                    const locs = res.data.locations || {};
                    const statesList = Object.keys(locs).sort();

                    setOptions(prev => ({
                        ...prev,
                        locations: locs,
                        states: statesList,
                        seasons: [...new Set(res.data.seasons || [])],
                        crops: [...new Set(res.data.crops || [])]
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch options:", error);
                showToast(t.errorOptions || "Failed to load location data.", 'error');
            } finally {
                setFetchingOptions(false);
            }
        };
        fetchOptions();
    }, [token, t, showToast]);

    const handleChange = useCallback((name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleStateChange = useCallback((state) => {
        const districtsList = options.locations[state] || [];
        setOptions(prev => ({ ...prev, districts: districtsList }));
        setFormData(prev => ({ ...prev, state: state, district: '' }));
    }, [options.locations]);

    const handleSubmit = useCallback(async () => {
        if (!formData.state || !formData.district || !formData.season || !formData.crop || !formData.area) {
            showToast(t.validationError || "Please fill in all fields.", 'error');
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const payload = {
                State_Name: formData.state,
                District_Name: formData.district,
                Crop_Year: parseInt(formData.year, 10),
                Season: formData.season,
                Crop: formData.crop,
                Area: parseFloat(formData.area)
            };

            const response = await fetch(`${API_URL}/ai/yield-prediction`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...payload,
                    plotId: selectedPlotId || undefined
                })
            });

            const data = await response.json();

            if (data.success) {
                setResult(data.data.predicted_production);
            } else {
                showToast(data.error || t.errorPredict || "Failed to predict yield", 'error');
            }
        } catch (error) {
            console.error(error);
            showToast(t.errorNetwork || "Network request failed", 'error');
        } finally {
            setLoading(false);
        }
    }, [formData, token, selectedPlotId, t, showToast]);

    const handleBack = useCallback(() => {
        if (isTab) {
            navigation.navigate('HomeTab');
        } else {
            navigation.goBack();
        }
    }, [isTab, navigation]);

    if (result) {
        return (
            <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
                <View style={[tw`flex-row items-center p-5 pb-2.5 border-b gap-3`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                    <TouchableOpacity
                        onPress={() => handleReset()}
                        style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}
                    >
                        <ChevronLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={tw`flex-1`}>
                        <Text style={[tw`text-xl font-black`, { color: colors.text }]}>
                            {t.title?.split(' ')[0] || "Yield"}{' '}
                            <Text style={tw`text-emerald-600`}>{t.title?.split(' ').slice(1).join(' ') || "Predictor"}</Text>
                        </Text>
                    </View>
                </View>

                <View style={tw`flex-1 justify-center items-center p-8`}>
                    <View style={[tw`w-25 h-25 rounded-full justify-center items-center mb-6`, { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }]}>
                        <CheckCircle size={64} color="#059669" />
                    </View>
                    <Text style={[tw`text-sm mb-2 font-bold uppercase`, { letterSpacing: 2, color: colors.textSecondary }]}>{t.estimatedLabel || "ESTIMATED YIELD:"}</Text>
                    <Text style={[tw`text-5xl font-black mb-4 text-center`, { color: colors.text }]}>
                        {typeof result === 'number' ? result.toFixed(2) : result} <Text style={[tw`text-2xl font-semibold`, { color: colors.textSecondary }]}>{t.tons || "Tons"}</Text>
                    </Text>
                    <Text style={[tw`text-center text-base leading-6 mb-10`, { color: colors.textSecondary }]}>
                        {t.resultDesc
                            ?.replace('{area}', formData.area)
                            ?.replace('{crop}', formData.crop)
                            ?.replace('{district}', formData.district)
                            ?.replace('{state}', formData.state) ||
                            `Predicted output for ${formData.area} hectares of ${formData.crop} in ${formData.district}, ${formData.state}.`}
                    </Text>

                    <TouchableOpacity
                        style={[tw`bg-emerald-600 p-5 rounded-2xl items-center justify-center w-full mb-4 shadow-xl elevation-6`]}
                        onPress={() => downloadReport({
                            result: (typeof result === 'number' ? result.toFixed(2) : result) + " Tons",
                            advice: "Harvest potential for " + formData.crop + " in " + formData.season + " season.",
                            inputs: {
                                [t.stateLabel || "State"]: formData.state,
                                [t.districtLabel || "District"]: formData.district,
                                [t.seasonLabel || "Season"]: formData.season,
                                [t.yearLabel || "Crop Year"]: formData.year,
                                [t.cropType || "Crop Type"]: formData.crop,
                                [t.areaLabel?.split(' ')[0] || "Area"]: formData.area
                            }
                        }, 'yield')}
                    >
                        <View style={tw`flex-row items-center gap-2.5`}>
                            <Download size={20} color="#FFF" />
                            <Text style={tw`text-white text-lg font-bold`}>{t.downloadReport || "Download Report"}</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }


    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            <View style={[tw`flex-row items-center p-5 pb-2.5 border-b gap-3`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={handleBack} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={tw`flex-1`}>
                    <Text style={[tw`text-2xl font-black`, { letterSpacing: -1, color: colors.text }]}>
                        {t.title?.split(' ')[0] || "Yield"}{' '}
                        <Text style={tw`text-emerald-600`}>{t.title?.split(' ').slice(1).join(' ') || "Predictor"}</Text>
                    </Text>
                    <Text style={[tw`text-xs font-semibold mt-0.5`, { color: colors.textSecondary }]}>{t.subtitle || "Forecast farm productivity with AI"}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={tw`p-5 pb-10`} showsVerticalScrollIndicator={false}>
                {fetchingOptions ? (
                    <View style={tw`items-center justify-center py-20`}>
                        <ActivityIndicator size="large" color="#059669" />
                        <Text style={[tw`mt-4 text-sm font-semibold`, { color: colors.textSecondary }]}>{t.loadingOptions || "Loading options..."}</Text>
                    </View>
                ) : (
                    <>
                        <View style={[tw`mb-6 p-4 rounded-3xl border shadow-sm elevation-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Text style={[tw`text-sm font-bold mb-4 uppercase`, { letterSpacing: 1, color: colors.text }]}>{t.farmPlot || "Farm Plot (Optional)"}</Text>
                            <PlotDropdown onSelect={handlePlotSelect} />
                        </View>

                        <View style={[tw`mb-6 p-4 rounded-3xl border shadow-sm elevation-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Text style={[tw`text-sm font-bold mb-4 uppercase`, { letterSpacing: 1, color: colors.text }]}>{t.locationTime || "Location & Time"}</Text>
                            <Dropdown
                                label={t.stateLabel || "State"}
                                value={formData.state}
                                options={options.states || []}
                                onSelect={handleStateChange}
                                icon={<MapPin size={18} color={colors.textSecondary} />}
                            />
                            <Dropdown
                                label={t.districtLabel || "District"}
                                value={formData.district}
                                options={options.districts}
                                onSelect={(val) => handleChange('district', val)}
                                icon={<MapPin size={18} color={colors.textSecondary} />}
                            />
                            <View style={tw`flex-row gap-3`}>
                                <InputGroup
                                    label={t.yearLabel || "Crop Year"}
                                    value={formData.year}
                                    onChange={v => handleChange('year', v)}
                                    icon={<Calendar size={18} color={colors.textSecondary} />}
                                    style={tw`flex-1`}
                                />
                                <Dropdown
                                    label={t.seasonLabel || "Season"}
                                    value={formData.season}
                                    options={options.seasons}
                                    onSelect={(val) => handleChange('season', val)}
                                    icon={<Layers size={18} color={colors.textSecondary} />}
                                    style={tw`flex-1`}
                                />
                            </View>
                        </View>

                        <View style={[tw`mb-6 p-4 rounded-3xl border shadow-sm elevation-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Text style={[tw`text-sm font-bold mb-4 uppercase`, { letterSpacing: 1, color: colors.text }]}>{t.cropDetails || "Crop Details"}</Text>
                            <Dropdown
                                label={t.cropType || "Crop Type"}
                                value={formData.crop}
                                options={options.crops}
                                onSelect={(val) => handleChange('crop', val)}
                                icon={<Sprout size={18} color={colors.textSecondary} />}
                            />
                            <InputGroup
                                label={t.areaLabel || "Field Area (Hectares)"}
                                value={formData.area}
                                onChange={v => handleChange('area', v)}
                                icon={<Scale size={18} color={colors.textSecondary} />}
                                placeholder="e.g. 2.5"
                            />
                        </View>

                        <TouchableOpacity
                            style={[tw`bg-emerald-600 p-5 rounded-2xl items-center justify-center shadow-xl elevation-6`, loading && tw`opacity-70`]}
                            onPress={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="#FFF" /> : (
                                <View style={tw`flex-row items-center gap-2`}>
                                    <Text style={tw`text-white text-lg font-bold`}>{t.predictBtn || "Predict Yield"}</Text>
                                    <TrendingUp size={20} color="#FFF" />
                                </View>
                            )}
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>
        </SafeAreaView >
    );
};

// End of screen
export default YieldPredictorScreen;
