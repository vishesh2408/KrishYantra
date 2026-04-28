import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { 
    View, 
    Text, 
    StyleSheet,
    ScrollView, 
    TouchableOpacity, 
    TextInput, 
    ActivityIndicator, 
    Alert, 
    Linking, 
    Dimensions,
    Platform,
    Modal,
    FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
    ChevronLeft, 
    Search, 
    Filter, 
    TrendingUp, 
    ArrowUpRight, 
    ArrowDownRight, 
    Globe, 
    X, 
    CheckCircle,
    MapPin,
    BarChart3,
    RefreshCcw,
    ChevronRight,
    Zap,
    ChevronDown,
    Calendar,
    Layout,
    AlertCircle
} from 'lucide-react-native';
import { LineChart } from 'react-native-chart-kit';
import marketService from '../services/marketService';
import AuthContext from '../features/auth/context/AuthContext';
import { API_URL } from '../config';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import tw from 'twrnc';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// --- Filter Component ---
const FilterSelect = ({ label, value, items, onSelect, icon, disabled, t }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const { colors } = useTheme();

    return (
        <View style={tw`flex-1`}>
            <Text style={[tw`text-[10px] font-black uppercase mb-1`, { letterSpacing: 2, color: colors.textSecondary }]}>{label}</Text>
            <TouchableOpacity
                disabled={disabled}
                style={[
                    tw`flex-row items-center px-3 py-3 rounded-xl border`, 
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    disabled && { opacity: 0.5 }
                ]}
                onPress={() => setModalVisible(true)}
            >
                <View style={tw`flex-row items-center flex-1 gap-2`}>
                    {icon}
                    <Text style={[tw`text-xs font-bold`, { color: colors.text }, !value && { color: colors.textSecondary }]} numberOfLines={1}>
                        {value || (label ? `${t.common?.select || 'Select'} ${label}` : t.common?.select || 'Select')}
                    </Text>
                </View>
                <ChevronDown size={14} color={colors.textSecondary} />
            </TouchableOpacity>

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={tw`flex-1 bg-slate-900/60 justify-end`}>
                    <View style={[tw`rounded-t-[32px] max-h-[80%] p-6 shadow-2xl elevation-10`, { backgroundColor: colors.surface }]}>
                        <View style={tw`w-10 h-1 bg-slate-200 rounded-full self-center mb-5`} />
                        <View style={[tw`flex-row justify-between items-center mb-4 pb-4 border-b`, { borderBottomColor: colors.border }]}>
                            <Text style={[tw`text-lg font-black`, { letterSpacing: -0.5, color: colors.text }]}>{t.common?.select || 'Select'} {label}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={[tw`p-2 rounded-xl`, { backgroundColor: colors.inputBg }]}><X size={20} color={colors.textSecondary}/></TouchableOpacity>
                        </View>
                        <TouchableOpacity style={[tw`py-4 border-b flex-row justify-between items-center`, { borderBottomColor: colors.border }]} onPress={() => { onSelect(''); setModalVisible(false); }}>
                            <Text style={[tw`text-base font-bold`, { color: colors.text }, !value && tw`text-emerald-600 font-extrabold`]}>{t.common?.all || 'All'} {label}</Text>
                        </TouchableOpacity>
                        <FlatList
                            data={items}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={[tw`py-4 border-b flex-row justify-between items-center`, { borderBottomColor: colors.border }]} onPress={() => { onSelect(item); setModalVisible(false); }}>
                                    <Text style={[tw`text-base font-bold`, { color: colors.text }, item === value && tw`text-emerald-600 font-extrabold`]}>{item}</Text>
                                    {item === value && <CheckCircle size={18} color="#059669" />}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const MarketInsightsScreen = ({ navigation }) => {
    const { token } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const { showToast } = useToast();
    const { translations } = useLanguage();
    const tm = translations?.market || {};
    const t = translations || { common: { all: 'All' } };

    // Filters
    const [filters, setFilters] = useState({ state: '', district: '', market: '', commodity: '' });
    const [locationData, setLocationData] = useState({ locations: {} });
    const [prices, setPrices] = useState([]);
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);

    // States for Forecast
    const [forecastData, setForecastData] = useState(null);
    const [isForecasting, setIsForecasting] = useState(false);
    const [showForecastModal, setShowForecastModal] = useState(false);
    
    // Pagination
    const [page, setPage] = useState(1);
    const ITEMS_PER_PAGE = 9;

    // --- Services ---

    const fetchData = useCallback(async (currentFilters = {}) => {
        setLoading(true);
        try {
            const [pricesRes, newsRes] = await Promise.all([
                marketService.getPrices(token, currentFilters),
                marketService.getNews(token)
            ]);
            if (pricesRes.success && Array.isArray(pricesRes.data)) setPrices(pricesRes.data);
            else if (Array.isArray(pricesRes)) setPrices(pricesRes);
            if (newsRes.success && Array.isArray(newsRes.data)) setNews(newsRes.data);
            else if (Array.isArray(newsRes)) setNews(newsRes);
        } catch (error) { console.error(error); } finally { setLoading(false); }
    }, [token]);

    useEffect(() => {
        const init = async () => {
            try {
                const locRes = await fetch(`${API_URL}/ai/yield-options`);
                const locData = await locRes.json();
                if (locData.success) setLocationData(locData.data || { locations: {} });
                await fetchData(filters);
            } catch (err) { console.error(err); }
        };
        init();
    }, []);

    useEffect(() => {
        const handler = setTimeout(() => { fetchData(filters); }, 500);
        return () => clearTimeout(handler);
    }, [filters.market, filters.commodity, filters.state, filters.district]);

    // --- Computed ---

    const currentPrices = useMemo(() => prices.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE), [prices, page]);

    const chartData = useMemo(() => {
        const sample = prices.slice(0, 6);
        if (sample.length === 0) return null;
        return {
            labels: sample.map(p => p.market.substring(0, 6) + '.'),
            datasets: [{
                data: sample.map(p => Number(p.modal_price) || 0),
                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                strokeWidth: 3
            }]
        };
    }, [prices]);

    // --- Actions ---

    const handleForecast = async (item) => {
        setIsForecasting(true);
        setShowForecastModal(true);
        setForecastData(null);
        try {
            const res = await marketService.predictPrice(token, {
                commodity: item.commodity,
                current_price: item.modal_price,
                state: item.state
            });
            if (res.success && res.data) setForecastData(res.data);
            else { showToast(tm.noDist || "No projection data", "error"); setShowForecastModal(false); }
        } catch (error) { setShowForecastModal(false); } finally { setIsForecasting(false); }
    };

    const openLink = (u) => u && Linking.openURL(u);

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[tw`flex-row items-center p-4 border-b`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[tw`w-10 h-10 rounded-xl justify-center items-center shadow-sm elevation-1`, { backgroundColor: colors.inputBg }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={tw`flex-1 pl-3`}>
                    <Text style={[tw`text-xl font-black`, { letterSpacing: -0.5, color: colors.text }]}>
                        {tm.title?.split(' ')[0] || "Market"}{' '}
                        <Text style={tw`text-emerald-600`}>{tm.title?.split(' ').slice(1).join(' ') || "Insights"}</Text>
                    </Text>
                    <View style={tw`flex-row items-center gap-1.5 mt-0.5`}>
                        <View style={tw`w-1.5 h-1.5 rounded-full bg-red-500`} />
                        <Text style={[tw`text-[10px] font-black text-slate-400 uppercase`, { letterSpacing: 2 }]}>{tm.liveData || "Live Data"}</Text>
                    </View>
                </View>
                <TouchableOpacity onPress={() => fetchData(filters)} style={[tw`w-10 h-10 rounded-xl justify-center items-center shadow-sm elevation-1`, { backgroundColor: colors.inputBg }]}>
                    <RefreshCcw size={20} color={colors.text} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={tw`pb-5`} showsVerticalScrollIndicator={false}>
                
                {/* Filters */}
                <View style={[tw`p-4 gap-3 border-b`, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                    <View style={tw`flex-row justify-between items-center mb-1`}>
                        <View style={tw`flex-row items-center gap-1.5`}>
                            <Filter size={16} color={colors.primary} />
                            <Text style={[tw`text-sm font-black`, { letterSpacing: -0.5, color: colors.text }]}>{tm.filters || "Filters"}</Text>
                        </View>
                        <TouchableOpacity onPress={() => setFilters({ state: '', district: '', market: '', commodity: '' })}>
                            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 11 }}>{tm.clearAll || "CLEAR ALL"}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={tw`flex-row gap-2.5`}>
                        <FilterSelect 
                            label={tm.stateLabel || tm.state || "State"}
                            value={filters.state}
                            items={Object.keys(locationData.locations || {}).sort()}
                            onSelect={(s) => setFilters(prev => ({ ...prev, state: s, district: '' }))}
                            icon={<MapPin size={12} color="#10B981" />}
                            t={t}
                        />
                        <FilterSelect 
                            label={tm.districtLabel || tm.district || "District"}
                            value={filters.district}
                            items={filters.state ? locationData.locations[filters.state].sort() : []}
                            onSelect={(d) => setFilters(prev => ({ ...prev, district: d }))}
                            icon={<Layout size={12} color="#3B82F6" />}
                            disabled={!filters.state}
                            t={t}
                        />
                    </View>
                    <View style={tw`flex-row gap-2.5`}>
                        <View style={tw`flex-1`}>
                            <Text style={[tw`text-[10px] font-black uppercase mb-1`, { letterSpacing: 2, color: colors.textSecondary }]}>{tm.marketLabel || tm.market || "Market Name"}</Text>
                            <View style={[tw`flex-row items-center px-3 py-2.5 rounded-xl border gap-2 shadow-sm elevation-1`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                <Search size={14} color={colors.textSecondary} />
                                <TextInput
                                    style={[tw`flex-1 text-sm font-bold`, { color: colors.text }]}
                                    placeholder={tm.searchPlaceholder || "Type to search..."}
                                    placeholderTextColor={colors.textSecondary}
                                    value={filters.market}
                                    onChangeText={(v) => setFilters(prev => ({ ...prev, market: v }))}
                                />
                            </View>
                        </View>
                        <View style={tw`flex-1`}>
                            <Text style={[tw`text-[10px] font-black uppercase mb-1`, { letterSpacing: 2, color: colors.textSecondary }]}>{tm.commodityLabel || tm.commodity || "Commodity"}</Text>
                            <View style={[tw`flex-row items-center px-3 py-2.5 rounded-xl border gap-2 shadow-sm elevation-1`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                <TrendingUp size={14} color={colors.textSecondary} />
                                <TextInput
                                    style={[tw`flex-1 text-sm font-bold`, { color: colors.text }]}
                                    placeholder={tm.searchPlaceholder || "Type to search..."}
                                    placeholderTextColor={colors.textSecondary}
                                    value={filters.commodity}
                                    onChangeText={(v) => setFilters(prev => ({ ...prev, commodity: v }))}
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {/* Price Section */}
                <View style={tw`flex-row justify-between items-center px-5 mb-4 mt-6`}>
                    <Text style={[tw`text-lg font-black`, { letterSpacing: -0.5, color: colors.text }]}>{tm.priceFeed || "Market Price Feed"}</Text>
                    {loading && <ActivityIndicator size="small" color={colors.primary} />}
                </View>

                <View style={tw`px-4 gap-3.5`}>
                    {currentPrices.map((item, idx) => (
                        <TouchableOpacity 
                            key={idx} 
                            style={[tw`p-5 rounded-[28px] border shadow-sm elevation-1`, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={() => handleForecast(item)}
                        >
                            <View style={tw`flex-row`}>
                                <View style={tw`flex-1 min-w-0`}>
                                    <View style={tw`flex-row justify-between items-start`}>
                                        <View style={tw`flex-1 mr-2`}>
                                            <View style={tw`flex-row items-center gap-2`}>
                                                <Text style={[tw`text-lg font-black`, { letterSpacing: -0.5, color: colors.text }]} numberOfLines={1}>{item.commodity}</Text>
                                                {item.is_live === false && (
                                                    <View style={[tw`px-1.5 py-0.5 rounded-md`, { backgroundColor: '#FEF3C7' }]}>
                                                        <Text style={tw`text-[7px] font-black text-amber-700 uppercase tracking-widest`}>ESTIMATED</Text>
                                                    </View>
                                                )}
                                            </View>
                                        </View>
                                        <TouchableOpacity 
                                            style={[tw`px-3 py-1.5 rounded-xl bg-emerald-600 justify-center items-center shadow-md shadow-emerald-500/30 elevation-3`, { shadowColor: '#059669' }]}
                                            onPress={() => handleForecast(item)}
                                        >
                                            <Text style={[tw`text-white text-[10px] font-black uppercase`, { letterSpacing: 1.5 }]}>{tm.forecast || "Forecast"}</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={[tw`text-xs font-bold mt-1`, { color: colors.textSecondary }]} numberOfLines={1}>{item.market}, {item.district}</Text>
                                    <Text style={[tw`text-[10px] font-bold mt-1 text-slate-400`, { color: colors.textSecondary }]}>{item.date}</Text>
                                </View>
                            </View>
                            <View style={[tw`flex-row justify-between items-end border-t mt-3 pt-3`, { borderTopColor: colors.border }]}>
                                <View>
                                    <Text style={[tw`text-[10px] font-black uppercase`, { letterSpacing: 2, color: colors.textSecondary }]}>{tm.modalPrice || "Modal Price"}</Text>
                                    <Text style={[tw`text-2xl font-black`, { letterSpacing: -1, color: colors.text }]}>₹{item.modal_price} <Text style={tw`text-[10px] font-black text-slate-400`}>{tm.perQuintal || "/ QT"}</Text></Text>
                                </View>
                                <View style={[tw`px-2.5 py-1.5 rounded-lg`, { backgroundColor: isDark ? '#064E3B' : '#F0FDF4' }]}>
                                    <Text style={tw`text-xs font-black text-emerald-600`}>{tm.stable || "Stable"}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                    {currentPrices.length === 0 && !loading && (
                        <View style={tw`p-10 items-center`}>
                            <AlertCircle size={40} color={colors.textSecondary} />
                            <Text style={[tw`text-sm font-bold mt-2.5`, { color: colors.textSecondary }]}>{tm.noPrices || "No records found."}</Text>
                        </View>
                    )}
                </View>

                {/* News Section */}
                <View style={[styles.secRow, { marginTop: 32 }]}>
                    <Text style={[styles.secTitleBold, { color: colors.text }]}>{tm.latestUpdates || "Latest Updates"}</Text>
                    <Globe size={18} color="#3B82F6" />
                </View>
                <View style={styles.newsList}>
                    {news.map((n, i) => (
                        <TouchableOpacity key={i} style={[styles.newsCard, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => openLink(n.url)}>
                            <View style={styles.newsHead}>
                                <View style={styles.nTag}><Text style={styles.nTagText}>{n.category || t.common?.update || "UPDATE"}</Text></View>
                                <Text style={[styles.nTime, { color: colors.textSecondary }]}>{n.time || t.common?.today || "Today"}</Text>
                            </View>
                            <Text style={[styles.newsTitle, { color: colors.text }]} numberOfLines={2}>{n.title}</Text>
                            <Text style={[styles.newsSource, { color: colors.primary }]}>{n.source}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Analysis Section */}
                <View style={[styles.secRow, { marginTop: 32 }]}>
                    <View>
                        <Text style={[styles.secTitleBold, { color: colors.text }]}>{tm.trendAnalysis || "Price Trend Analysis"}</Text>
                        <Text style={[styles.secSubText, { color: colors.textSecondary }]}>{tm.trendSubtitle || "Market-wise price distribution and analysis"}</Text>
                    </View>
                    <BarChart3 size={20} color={colors.primary} />
                </View>

                {chartData ? (
                    <View style={[styles.chartBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <LineChart
                            data={chartData}
                            width={SCREEN_WIDTH - 64}
                            height={220}
                            yAxisLabel="₹"
                            chartConfig={{
                                backgroundColor: colors.surface,
                                backgroundGradientFrom: colors.surface,
                                backgroundGradientTo: colors.surface,
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                                labelColor: (opacity = 1) => colors.textSecondary,
                                style: { borderRadius: 16 },
                                propsForDots: { r: "5", strokeWidth: "2", stroke: "#10B981" }
                            }}
                            bezier
                            style={{ marginVertical: 8, borderRadius: 16 }}
                        />
                    </View>
                ) : (
                    <View style={styles.loader}><ActivityIndicator color={colors.primary} /></View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* AI Modal */}
            <Modal visible={showForecastModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalBox, { backgroundColor: colors.surface }]}>
                        <View style={styles.modalHandle} />
                        <View style={styles.modalHeaderSpace}>
                            <View style={{ flex: 1 }}>
                                <View style={styles.aiBadge}>
                                    <TrendingUp size={12} color="#FFF" />
                                    <Text style={styles.aiBadgeText}>{tm.aiReport || "AI Prediction Report"}</Text>
                                </View>
                                <Text style={[styles.modalCName, { color: colors.text }]}>{forecastData?.commodity || 'Analysis'}</Text>
                                <Text style={[styles.modalMDesc, { color: colors.textSecondary }]}>{tm.threeMonthOutlook || "3-Month Price Outlook"}</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowForecastModal(false)}><X size={24} color={colors.textSecondary} /></TouchableOpacity>
                        </View>
                        {isForecasting ? (
                            <View style={styles.modalLoading}><ActivityIndicator size="large" color={colors.primary}/></View>
                        ) : forecastData ? (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.forecastList}>
                                    {(forecastData.trends || forecastData.forecast)?.map((f, i) => (
                                        <View key={i} style={[styles.forecastCard, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                                            <View style={styles.forecastCardLeft}>
                                                <View style={[styles.monthCircle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                                    <Text style={[styles.monthText, { color: colors.textSecondary }]}>{tm.monthLabel || "M"}{f.month}</Text>
                                                </View>
                                                <View style={{ marginLeft: 12 }}>
                                                    <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>{tm.expectedPrice || "EXPECTED PRICE"}</Text>
                                                    <Text style={[styles.cardPrice, { color: colors.text }]}>₹{f.price}</Text>
                                                </View>
                                            </View>
                                            <View style={[styles.trendBadge, { backgroundColor: f.trend === 'up' ? '#D1FAE5' : '#FEE2E2' }]}>
                                                {f.trend === 'up' ? <ArrowUpRight size={14} color="#059669" /> : <ArrowDownRight size={14} color="#DC2626" />}
                                                <Text style={[styles.trendText, { color: f.trend === 'up' ? '#059669' : '#DC2626' }]}>{Math.abs(f.change)}%</Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                                <View style={[styles.warningBox, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7' }]}>
                                    <Text style={[styles.warningText, { color: '#B45309' }]}>
                                        {tm.forecastDisclaimer || "*Predictions are generated using AI modeling and should be used as strategic guidance, not financial certainty. Market dynamics can shift rapidly."}
                                    </Text>
                                </View>
                            </ScrollView>
                        ) : null}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    iconBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
    liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' },
    liveText: { fontSize: 10, fontWeight: '800', color: '#64748B', textTransform: 'uppercase' },

    section: { padding: 16, gap: 12 },
    secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    secTitle: { fontSize: 15, fontWeight: '800' },
    row: { flexDirection: 'row', gap: 10 },
    filterBox: { flex: 1 },
    filterLabel: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 2 },
    filterInput: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
    filterText: { fontSize: 12, fontWeight: '700' },
    inputBox: { flex: 1 },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 10, borderRadius: 12, borderWidth: 1, gap: 6 },
    inputField: { flex: 1, fontSize: 13, fontWeight: '700' },

    secRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16 },
    secTitleBold: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
    secSubText: { fontSize: 12, fontWeight: '600' },

    grid: { paddingHorizontal: 16, gap: 14 },
    pCard: { padding: 18, borderRadius: 28, borderWidth: 1 },
    pCardTop: { flexDirection: 'row' },
    pCommodity: { fontSize: 19, fontWeight: '900', flex: 1, marginRight: 8 },
    forecastLabelBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 },
    forecastLabelText: { color: '#FFF', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
    pMarket: { fontSize: 13, fontWeight: '700', marginTop: 4 },
    pDate: { fontSize: 10, fontWeight: '600', marginTop: 4 },
    pCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    pPriceLabel: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
    pPriceTag: { fontSize: 24, fontWeight: '900' },
    pStatus: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    pStatusText: { fontSize: 12, fontWeight: '900', color: '#059669' },
    empty: { padding: 40, alignItems: 'center' },
    emptyText: { fontSize: 14, fontWeight: '600', marginTop: 10 },

    newsList: { paddingHorizontal: 16, gap: 12 },
    newsCard: { padding: 18, borderRadius: 20, borderWidth: 1, gap: 8 },
    newsHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    nTag: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    nTagText: { fontSize: 10, fontWeight: '800', color: '#64748B' },
    nTime: { fontSize: 10, fontWeight: '600' },
    newsTitle: { fontSize: 15, fontWeight: '800', lineHeight: 20 },
    newsSource: { fontSize: 11, fontWeight: '800' },

    chartBox: { marginHorizontal: 16, padding: 16, borderRadius: 28, borderWidth: 1, alignItems: 'center' },
    loader: { padding: 50, alignItems: 'center' },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalBox: { borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, maxHeight: SCREEN_WIDTH * 1.8 },
    modalHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
    modalHeaderSpace: { flexDirection: 'row', marginBottom: 20 },
    aiBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start', marginBottom: 6 },
    aiBadgeText: { fontSize: 10, fontWeight: '900', color: '#FFF', textTransform: 'uppercase', letterSpacing: 2 },
    modalCName: { fontSize: 24, fontWeight: '900', marginBottom: 2 },
    modalMDesc: { fontSize: 13, fontWeight: '600' },
    modalLoading: { height: 300, justifyContent: 'center' },
    forecastList: { gap: 12, marginBottom: 20 },
    forecastCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 20, borderWidth: 1 },
    forecastCardLeft: { flexDirection: 'row', alignItems: 'center' },
    monthCircle: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    monthText: { fontSize: 14, fontWeight: '900' },
    cardLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
    cardPrice: { fontSize: 18, fontWeight: '900' },
    trendBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
    trendText: { fontSize: 12, fontWeight: '900' },
    warningBox: { padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 20 },
    warningText: { fontSize: 10, fontWeight: '700', textAlign: 'center', lineHeight: 16 },
    modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', padding: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    listItem: { paddingVertical: 14, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    listItemText: { fontSize: 16, fontWeight: '700' },
    selectedItemText: { color: '#059669', fontWeight: '900' },
    scrollContent: { paddingBottom: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, paddingBottom: 16 }
});

export default MarketInsightsScreen;
