import React from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, SafeAreaView
} from 'react-native';
import { 
    Brain, Sprout, TrendingUp, ShieldAlert, 
    CheckCircle2, Info, ArrowLeft, ChevronRight 
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

const CapabilitiesScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();

    const sections = [
        {
            title: "Crop Advisor",
            icon: Sprout,
            description: "Advanced NPK-based recommendation engine for optimal soil health and crop selection.",
            crops: ["Apple", "Banana", "Blackgram", "Chickpea", "Coconut", "Coffee", "Cotton", "Grapes", "Jute", "Kidneybeans", "Lentil", "Maize", "Mango", "Mothbeans", "Mungbean", "Muskmelon", "Orange", "Papaya", "Pigeonpeas", "Pomegranate", "Rice", "Watermelon"],
            color: "#10B981" // emerald
        },
        {
            title: "Fertilizer Planner",
            icon: Sprout,
            description: "Precision nutrient dosing calculations based on current soil analysis and target crop.",
            crops: ["Apple", "Banana", "Blackgram", "Chickpea", "Coconut", "Coffee", "Cotton", "Grapes", "Jute", "Kidneybeans", "Lentil", "Maize", "Mango", "Mothbeans", "Mungbean", "Muskmelon", "Orange", "Papaya", "Pigeonpeas", "Pomegranate", "Rice", "Watermelon"],
            color: "#059669" // emerald-700
        },
        {
            title: "Disease Detection",
            icon: ShieldAlert,
            description: "Deep-learning models trained to identify specific leaf pathologies and health status.",
            crops: ["Corn (Maize)", "Potato", "Rice", "Sugarcane", "Wheat"],
            additionalInfo: "Supports various blights, rusts, and healthy leaf verification.",
            color: "#F43F5E" // rose
        },
        {
            title: "Yield Predictor",
            icon: TrendingUp,
            description: "Geospatial and seasonal analysis covering majority of Indian agriculture.",
            crops: ["Rice", "Wheat", "Maize", "Sugarcane", "Cotton", "Potato", "Onion", "Gram", "Groundnut", "and 80+ other varieties..."],
            color: "#3B82F6" // blue
        }
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>AI Capabilities</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Supported Crops & Logic</Text>
                </View>
                <View style={[styles.headerIconBox, { backgroundColor: colors.primary }]}>
                    <Brain size={20} color="#FFF" />
                </View>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={[styles.introCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.introText, { color: colors.textSecondary }]}>
                        KrishYantra uses specialized machine learning models. Below is the list of crops supported by our intelligence engine.
                    </Text>
                </View>

                {sections.map((section, idx) => (
                    <View key={idx} style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.iconBox, { backgroundColor: section.color + '15' }]}>
                                <section.icon size={22} color={section.color} />
                            </View>
                            <View style={styles.sectionTitleBox}>
                                <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
                                <Text style={[styles.sectionDesc, { color: colors.textSecondary }]}>{section.description}</Text>
                            </View>
                        </View>

                        <View style={styles.cropGrid}>
                            {section.crops.map((crop, cidx) => (
                                <View 
                                    key={cidx} 
                                    style={[styles.cropBadge, { backgroundColor: isDark ? '#1e293b' : '#f1f5f9' }]}
                                >
                                    <Text style={[styles.cropText, { color: colors.text }]}>{crop}</Text>
                                </View>
                            ))}
                        </View>

                        {section.additionalInfo && (
                            <View style={[styles.infoBox, { backgroundColor: colors.background }]}>
                                <Info size={14} color={colors.textSecondary} />
                                <Text style={[styles.infoText, { color: colors.textSecondary }]}>{section.additionalInfo}</Text>
                            </View>
                        )}
                    </View>
                ))}

                <View style={styles.footer}>
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                        Models are updated seasonally. Accuracy depends on data quality and regional variance.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
        paddingTop: 10,
        gap: 15,
        borderBottomWidth: 1,
    },
    backBtn: {
        padding: 8,
        borderRadius: 12,
    },
    headerContent: { flex: 1 },
    headerTitle: { fontSize: 20, fontWeight: '900' },
    headerSubtitle: { fontSize: 12 },
    headerIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollView: { flex: 1 },
    scrollContent: { padding: 16, paddingBottom: 40 },
    introCard: {
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        marginBottom: 20,
    },
    introText: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
        textAlign: 'center',
    },
    sectionCard: {
        borderRadius: 24,
        borderWidth: 1,
        padding: 20,
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 20,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionTitleBox: { flex: 1 },
    sectionTitle: { fontSize: 18, fontWeight: '900', marginBottom: 4 },
    sectionDesc: { fontSize: 12, lineHeight: 18 },
    cropGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    cropBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    cropText: {
        fontSize: 12,
        fontWeight: '700',
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 12,
        marginTop: 16,
    },
    infoText: { fontSize: 11, fontWeight: '600' },
    footer: {
        marginTop: 20,
        alignItems: 'center',
    },
    divider: {
        width: 40,
        height: 4,
        borderRadius: 2,
        marginBottom: 16,
    },
    footerText: {
        fontSize: 11,
        textAlign: 'center',
        lineHeight: 16,
        paddingHorizontal: 40,
    }
});

export default CapabilitiesScreen;
