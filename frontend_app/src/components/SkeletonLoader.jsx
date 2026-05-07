import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const SkeletonBlock = ({ style, colors, isDark }) => {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [opacity]);

    return (
        <Animated.View 
            style={[
                styles.block, 
                style, 
                { opacity, backgroundColor: isDark ? '#334155' : '#E2E8F0' }
            ]} 
        />
    );
};

const SkeletonCard = ({ colors, isDark }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
            <SkeletonBlock style={styles.avatar} colors={colors} isDark={isDark} />
            <View style={styles.lines}>
                <SkeletonBlock style={[styles.line, { width: '75%' }]} colors={colors} isDark={isDark} />
                <View style={styles.gridRow}>
                    <SkeletonBlock style={[styles.line, { width: '60%' }]} colors={colors} isDark={isDark} />
                    <SkeletonBlock style={[styles.line, { width: '30%' }]} colors={colors} isDark={isDark} />
                </View>
                <SkeletonBlock style={[styles.line, { width: '90%' }]} colors={colors} isDark={isDark} />
                <View style={styles.gridRow}>
                    <SkeletonBlock style={[styles.line, { width: '25%' }]} colors={colors} isDark={isDark} />
                    <SkeletonBlock style={[styles.line, { width: '50%' }]} colors={colors} isDark={isDark} />
                    <SkeletonBlock style={[styles.line, { width: '20%' }]} colors={colors} isDark={isDark} />
                </View>
            </View>
        </View>
    </View>
);

const SkeletonLoader = ({ count = 4 }) => {
    const { colors, isDark } = useTheme();

    return (
        <View style={styles.container}>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} colors={colors} isDark={isDark} />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 16 },
    card: {
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
    },
    row: { flexDirection: 'row', gap: 14 },
    avatar: { width: 44, height: 44, borderRadius: 22 },
    lines: { flex: 1, gap: 14, paddingVertical: 4 },
    gridRow: { flexDirection: 'row', gap: 12 },
    line: { height: 10, borderRadius: 6 },
    block: {},
});

export default SkeletonLoader;
