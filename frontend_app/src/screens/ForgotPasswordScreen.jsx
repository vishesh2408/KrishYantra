import React, { useState, useContext } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { ArrowLeft, Mail, Key, Lock, Eye, EyeOff } from 'lucide-react-native';
import AuthContext from '../features/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';

import { useLanguage } from '../context/LanguageContext';

const ForgotPasswordScreen = ({ navigation }) => {
    const { colors, isDark } = useTheme();
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);

    const { forgotPassword, resetPassword } = useContext(AuthContext);
    const { showToast } = useToast();
    const { translations } = useLanguage();
    const ta = translations?.auth || {};
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSendOTP = async () => {
        if (!email) {
            showToast(ta.emailPlaceholder || "Please enter your email", "error");
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await forgotPassword(email);
            if (res.success) {
                showToast(ta.otpSent || "OTP sent to your email!", "success");
                setStep(2);
            } else {
                showToast(res.error || "Failed to send OTP", "error");
            }
        } catch (e) {
            showToast(ta.error || "An error occurred", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async () => {
        if (!otp || !password) {
            showToast(ta.fillFields || "Please fill all fields", "error");
            return;
        }
        if (password.length < 6) {
            showToast(ta.passMin || "Password must be at least 6 characters", "error");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await resetPassword(email, otp, password);
            if (res.success) {
                showToast(ta.resetSuccess || "Password reset successful!", "success");
                navigation.replace('Login');
            } else {
                showToast(res.error || ta.resetFailed || "Reset failed", "error");
            }
        } catch (e) {
            showToast(ta.error || "An error occurred", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.contentContainer}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.textSecondary} />
                </TouchableOpacity>

                <View style={styles.header}>
                    <View style={[styles.iconContainer, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#D1FAE5' }]}>
                        {step === 1 ? <Mail size={32} color="#059669" /> : <Key size={32} color="#059669" />}
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>{step === 1 ? ta.resetPassword : ta.verifyReset}</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        {step === 1 ? ta.enterEmailOtp : ta.enterOtp?.replace('{email}', email)}
                    </Text>
                </View>

                <View style={styles.form}>
                    {step === 1 ? (
                        <>
                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Mail size={20} color={colors.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder={ta.emailPlaceholder || "Email address"}
                                    placeholderTextColor={colors.textSecondary}
                                    value={email}
                                    onChangeText={setEmail}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                />
                            </View>

                            <TouchableOpacity
                                style={styles.button}
                                onPress={handleSendOTP}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.buttonText}>{ta.sendOtp || "Send OTP"}</Text>
                                )}
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Key size={20} color={colors.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder={ta.otpPlaceholder || "Enter 6-digit OTP"}
                                    placeholderTextColor={colors.textSecondary}
                                    value={otp}
                                    onChangeText={setOtp}
                                    keyboardType="number-pad"
                                    maxLength={6}
                                />
                            </View>

                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Lock size={20} color={colors.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder={ta.newPasswordPlaceholder || "New Password"}
                                    placeholderTextColor={colors.textSecondary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff size={20} color={colors.textSecondary} /> : <Eye size={20} color={colors.textSecondary} />}
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={styles.button}
                                onPress={handleResetPassword}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.buttonText}>{ta.resetPassword || "Reset Password"}</Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity onPress={() => setStep(1)} style={{ alignItems: 'center', marginTop: 12 }}>
                                <Text style={{ color: '#059669', fontWeight: '700' }}>{ta.changeEmail || "Change Email"} / {ta.resendOtp || "Resend OTP"}</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    contentContainer: { flex: 1, justifyContent: 'center', padding: 24 },
    header: { alignItems: 'center', marginBottom: 32 },
    iconContainer: { width: 64, height: 64, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    title: { fontSize: 24, fontWeight: '900', marginBottom: 8, letterSpacing: -0.5 },
    subtitle: { fontSize: 16, fontWeight: '600' },
    form: { gap: 16 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, height: 56 },
    inputIcon: { marginRight: 12 },
    input: { flex: 1, fontSize: 16, fontWeight: '600' },
    button: { backgroundColor: '#059669', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
    buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
    backButton: { position: 'absolute', top: 24, left: 24, zIndex: 10, padding: 8 },
});

export default ForgotPasswordScreen;
