import React, { useState, useContext, useCallback, useEffect } from 'react';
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
import tw from 'twrnc';
import Dropdown from '../components/common/Dropdown';
import PlotDropdown from '../components/common/PlotDropdown';
import InputGroup from '../components/common/InputGroup';

const YieldPredictorScreen = ({ navigation, route }) => {
    const isTab = route.name === 'YieldPredictorTab';
    const { plots, selectedPlotId } = usePlotContext();
    const { token } = useContext(AuthContext);
    const { showToast } = useToast();
    const { colors, isDark } = useTheme();
    const { downloadReport } = usePdf();
    const [loading, setLoading] = useState(false);
    const [fetchingOptions, setFetchingOptions] = useState(true);
    const [result, setResult] = useState(null);

    const handlePlotSelect = useCallback((plotId) => {
        if (plotId) {
            const plot = plots.find(p => p._id === plotId);
            if (plot) {
                setFormData(prev => ({
                    ...prev,
                    area: plot.area.toString(),
                    crop: plot.primaryCrop || prev.crop
                }));
            }
        }
    }, [plots]);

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
                showToast("Failed to load location data.", 'error');
            } finally {
                setFetchingOptions(false);
            }
        };
        fetchOptions();
    }, [token]);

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
            showToast("Please fill in all fields.", 'error');
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const payload = {
                State_Name: formData.state,
                District_Name: formData.district,
                Crop_Year: parseInt(formData.year),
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
                showToast(data.error || "Failed to predict yield", 'error');
            }
        } catch (error) {
            console.error(error);
            showToast("Network request failed", 'error');
        } finally {
            setLoading(false);
        }
    }, [formData, token, selectedPlot]);

    if (result) {
        return (
            <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
                <View style={tw`flex-1 justify-center items-center p-8`}>
                    <View style={[tw`w-25 h-25 rounded-full justify-center items-center mb-6`, { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }]}>
                        <CheckCircle size={64} color="#059669" />
                    </View>
                    <Text style={[tw`text-sm mb-2 font-bold tracking-widest uppercase`, { color: colors.textSecondary }]}>ESTIMATED YIELD:</Text>
                    <Text style={[tw`text-5xl font-black mb-4 text-center`, { color: colors.text }]}>
                        {typeof result === 'number' ? result.toFixed(2) : result} <Text style={[tw`text-2xl font-semibold`, { color: colors.textSecondary }]}>Tons</Text>
                    </Text>
                    <Text style={[tw`text-center text-base leading-6 mb-10`, { color: colors.textSecondary }]}>
                        Predicted output for {formData.area} hectares of {formData.crop} in {formData.district}, {formData.state}.
                    </Text>

                    <TouchableOpacity
                        style={[tw`border-2 p-5 rounded-2xl items-center justify-center w-full mb-4`, { borderColor: '#059669' }]}
                        onPress={() => setResult(null)}
                    >
                        <Text style={tw`text-emerald-600 text-lg font-bold`}>New Prediction</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[tw`bg-emerald-600 p-5 rounded-2xl items-center justify-center w-full mb-4 shadow-xl elevation-6`]}
                        onPress={() => downloadReport({
                            result: (typeof result === 'number' ? result.toFixed(2) : result) + " Tons",
                            advice: "Harvest potential for " + formData.crop + " in " + formData.season + " season.",
                            inputs: {
                                "State": formData.state,
                                "District": formData.district,
                                "Season": formData.season,
                                "Crop Year": formData.year,
                                "Crop Type": formData.crop,
                                "Area (Ha)": formData.area
                            }
                        }, 'yield')}
                    >
                        <View style={tw`flex-row items-center gap-2.5`}>
                            <Download size={20} color="#FFF" />
                            <Text style={tw`text-white text-lg font-bold`}>Download Report</Text>
                        </View>
                    </TouchableOpacity>

                    {!isTab && (
                        <TouchableOpacity
                            style={[tw`bg-emerald-600 p-5 rounded-2xl items-center justify-center w-full`]}
                            onPress={() => navigation.navigate('MainTabs', { screen: 'HomeTab' })}
                        >
                            <Text style={tw`text-white text-lg font-bold`}>Go to Dashboard</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </SafeAreaView>
        );
    }

    const handleBack = useCallback(() => {
        if (isTab) {
            navigation.navigate('HomeTab');
        } else {
            navigation.goBack();
        }
    }, [isTab, navigation]);

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            <View style={[tw`flex-row items-center p-5 pb-2.5 border-b gap-3`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={handleBack} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={tw`flex-1`}>
                    <Text style={[tw`text-2xl font-black tracking-tighter`, { color: colors.text }]}>Yield <Text style={tw`text-emerald-600`}>Predictor</Text></Text>
                    <Text style={[tw`text-xs font-semibold mt-0.5`, { color: colors.textSecondary }]}>Forecast farm productivity with AI</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={tw`p-5 pb-10`} showsVerticalScrollIndicator={false}>
                {fetchingOptions ? (
                    <SkeletonLoader count={3} />
                ) : (
                    <>
                        <View style={[tw`mb-6 p-4 rounded-3xl border shadow-sm elevation-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Text style={[tw`text-sm font-bold mb-4 uppercase tracking-wide`, { color: colors.text }]}>Farm Plot (Optional)</Text>
                            <PlotDropdown onSelect={handlePlotSelect} />
                        </View>

                        <View style={[tw`mb-6 p-4 rounded-3xl border shadow-sm elevation-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Text style={[tw`text-sm font-bold mb-4 uppercase tracking-wide`, { color: colors.text }]}>Location & Time</Text>
                            <Dropdown
                                label="State"
                                value={formData.state}
                                options={options.states || []}
                                onSelect={handleStateChange}
                                icon={<MapPin size={18} color={colors.textSecondary} />}
                            />
                            <Dropdown
                                label="District"
                                value={formData.district}
                                options={options.districts}
                                onSelect={(val) => handleChange('district', val)}
                                icon={<MapPin size={18} color={colors.textSecondary} />}
                            />
                            <View style={tw`flex-row gap-3`}>
                                <InputGroup
                                    label="Crop Year"
                                    value={formData.year}
                                    onChange={v => handleChange('year', v)}
                                    icon={<Calendar size={18} color={colors.textSecondary} />}
                                    style={tw`flex-1`}
                                />
                                <Dropdown
                                    label="Season"
                                    value={formData.season}
                                    options={options.seasons}
                                    onSelect={(val) => handleChange('season', val)}
                                    icon={<Layers size={18} color={colors.textSecondary} />}
                                    style={tw`flex-1`}
                                />
                            </View>
                        </View>

                        <View style={[tw`mb-6 p-4 rounded-3xl border shadow-sm elevation-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Text style={[tw`text-sm font-bold mb-4 uppercase tracking-wide`, { color: colors.text }]}>Crop Details</Text>
                            <Dropdown
                                label="Crop Type"
                                value={formData.crop}
                                options={options.crops}
                                onSelect={(val) => handleChange('crop', val)}
                                icon={<Sprout size={18} color={colors.textSecondary} />}
                            />
                            <InputGroup
                                label="Field Area (Hectares)"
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
                                    <Text style={tw`text-white text-lg font-bold`}>Predict Yield</Text>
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
