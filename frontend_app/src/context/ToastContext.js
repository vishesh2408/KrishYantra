import React, { createContext, useState, useContext, useEffect, useRef, useCallback } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions, Platform } from 'react-native';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react-native';

const ToastContext = createContext();

const { width } = Dimensions.get('window');

export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null);
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-100)).current;
    const progressWidth = useRef(new Animated.Value(0)).current;

    const hideToast = useCallback(() => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: -20,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => setToast(null));
    }, [opacity, translateY]);

    const showToast = useCallback((message, type = 'info', duration = 4000) => {
        setToast({ message, type });
        
        // Reset animations
        opacity.setValue(0);
        translateY.setValue(-50);
        progressWidth.setValue(1);

        Animated.parallel([
            Animated.spring(opacity, {
                toValue: 1,
                useNativeDriver: true,
                friction: 8,
                tension: 40
            }),
            Animated.spring(translateY, {
                toValue: 0,
                useNativeDriver: true,
                friction: 8,
                tension: 40
            })
        ]).start();

        // Progress bar animation
        Animated.timing(progressWidth, {
            toValue: 0,
            duration: duration,
            useNativeDriver: false,
        }).start();

        setTimeout(() => {
            hideToast();
        }, duration);
    }, [opacity, translateY, progressWidth, hideToast]);

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle color="#10B981" size={22} />;
            case 'error': return <AlertCircle color="#EF4444" size={22} />;
            default: return <Info color="#3B82F6" size={22} />;
        }
    };

    const getAccentColor = (type) => {
        switch (type) {
            case 'success': return '#10B981';
            case 'error': return '#EF4444';
            default: return '#3B82F6';
        }
    };

    return (
        <ToastContext.Provider value={{ showToast, hideToast }}>
            {children}
            {toast && (
                <Animated.View style={[
                    styles.toastContainer, 
                    { 
                        opacity, 
                        transform: [{ translateY }] 
                    }
                ]}>
                    <View style={styles.toastCard}>
                        {/* Glass Layer */}
                        <View style={styles.glassBackground} />
                        
                        <View style={styles.contentContainer}>
                            <View style={styles.statusIcon}>
                                {getIcon(toast.type)}
                            </View>
                            
                            <View style={styles.textContainer}>
                                <Text style={styles.title}>{toast.type.toUpperCase()}</Text>
                                <Text style={styles.message}>{toast.message}</Text>
                            </View>

                            <X color="#94A3B8" size={18} onPress={hideToast} style={styles.closeIcon} />
                        </View>

                        {/* Progress Bar */}
                        <View style={styles.progressContainer}>
                            <Animated.View style={[
                                styles.progressBar, 
                                { 
                                    backgroundColor: getAccentColor(toast.type),
                                    width: progressWidth.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0%', '100%']
                                    })
                                }
                            ]} />
                        </View>
                    </View>
                </Animated.View>
            )}
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

const styles = StyleSheet.create({
    toastContainer: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 40,
        left: 0,
        right: 0,
        zIndex: 9999,
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    toastCard: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        overflow: 'hidden',
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.1,
                shadowRadius: 20,
            },
            android: {
                elevation: 10,
            }
        }),
        borderWidth: 1,
        borderColor: 'rgba(226, 232, 240, 0.8)',
    },
    glassBackground: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
    },
    contentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingBottom: 18,
    },
    statusIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(241, 245, 249, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 10,
        fontWeight: '900',
        color: '#64748B',
        letterSpacing: 1,
        marginBottom: 2,
    },
    message: {
        color: '#1E293B',
        fontWeight: '700',
        fontSize: 14,
        lineHeight: 20,
    },
    closeIcon: {
        marginLeft: 10,
        padding: 5,
    },
    progressContainer: {
        height: 3,
        width: '100%',
        backgroundColor: 'rgba(241, 245, 249, 0.8)',
        bottom: 0,
        position: 'absolute',
    },
    progressBar: {
        height: '100%',
        borderRadius: 3,
    }
});

export default ToastContext;
