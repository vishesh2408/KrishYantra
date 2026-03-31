import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

const SkeletonBlock = ({ style }) => {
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
    }, []);

    return <Animated.View style={[styles.block, style, { opacity }]} />;
};

const SkeletonCard = () => (
    <View style={styles.card}>
        <View style={styles.row}>
            <SkeletonBlock style={styles.avatar} />
            <View style={styles.lines}>
                <SkeletonBlock style={[styles.line, { width: '75%' }]} />
                <View style={styles.gridRow}>
                    <SkeletonBlock style={[styles.line, { width: '60%' }]} />
                    <SkeletonBlock style={[styles.line, { width: '30%' }]} />
                </View>
                <SkeletonBlock style={[styles.line, { width: '90%' }]} />
                <View style={styles.gridRow}>
                    <SkeletonBlock style={[styles.line, { width: '25%' }]} />
                    <SkeletonBlock style={[styles.line, { width: '50%' }]} />
                    <SkeletonBlock style={[styles.line, { width: '20%' }]} />
                </View>
            </View>
        </View>
    </View>
);

const SkeletonLoader = ({ count = 4 }) => (
    <View style={styles.container}>
        {Array.from({ length: count }).map((_, i) => (
            <SkeletonCard key={i} />
        ))}
    </View>
);

const styles = StyleSheet.create({
    container: { padding: 16, gap: 16 },
    card: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
    },
    row: { flexDirection: 'row', gap: 14 },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E2E8F0' },
    lines: { flex: 1, gap: 14, paddingVertical: 4 },
    gridRow: { flexDirection: 'row', gap: 12 },
    line: { height: 10, borderRadius: 6, backgroundColor: '#E2E8F0' },
    block: {},
});

export default SkeletonLoader;
