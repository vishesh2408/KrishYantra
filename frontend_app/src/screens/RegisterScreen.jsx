import React, { useState, useContext, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import AuthContext from '../features/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, User, ArrowLeft } from 'lucide-react-native';
import InputField from '../components/common/InputField';
import Button from '../components/common/Button';
import AuthHeader from '../features/auth/components/AuthHeader';
import { useLanguage } from '../context/LanguageContext';
import tw from 'twrnc';

const RegisterScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(0);

    const { register, verifyEmail, loginWithGoogle } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const { showToast } = useToast();
    const { translations } = useLanguage();
    const ta = useMemo(() => translations?.auth || {}, [translations]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRegister = useCallback(async () => {
        if (!name || !email || !password || !confirmPassword) {
            showToast(ta.fillFields || "Please fill in all fields", "error");
            return;
        }
        if (password !== confirmPassword) {
            showToast(ta.passwordsMatch || "Passwords do not match", "error");
            return;
        }
        setIsSubmitting(true);
        const res = await register({ name, email, password, role: 'farmer' });
        setIsSubmitting(false);

        if (res.success) {
            showToast(ta.regSuccess || "Registration successful. Check your email for OTP.", "success");
            setStep(1);
        } else {
            showToast(res.error, "error");
        }
    }, [name, email, password, confirmPassword, register, showToast, ta.fillFields, ta.passwordsMatch, ta.regSuccess]);

    const handleVerify = useCallback(async () => {
        if (!otp || otp.length !== 6) {
            showToast(ta.verifyCode || "Please enter a valid 6-digit code", "error");
            return;
        }
        setIsSubmitting(true);
        const res = await verifyEmail(email, otp);
        setIsSubmitting(false);

        if (!res.success) {
            showToast(ta.invalidCode || "Invalid code or expired", "error");
        } else {
            showToast(ta.emailVerified || "Email Verified!", "success");
        }
    }, [otp, email, verifyEmail, showToast, ta.verifyCode, ta.invalidCode, ta.emailVerified]);

    const handleGoogleLogin = async () => {
        try {
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();
            const idToken = userInfo.data?.idToken;

            if (idToken) {
                setIsSubmitting(true);
                const res = await loginWithGoogle(idToken);
                setIsSubmitting(false);

                if (res.selectionRequired) {
                    showToast(ta.accExists || "Account exists. Please login to select role.", "info");
                    navigation.replace('Login');
                } else if (res.success) {
                    showToast(ta.googleSuccess || "Google Login Successful", "success");
                    const role = res.user?.role;
                    if (role === 'admin') navigation.replace('Admin');
                    else if (role === 'agronomist') navigation.replace('Agronomist');
                    else navigation.replace('MainTabs');
                } else {
                    showToast(res.error, "error");
                }
            }
        } catch (error) {
            if (error.code !== statusCodes.SIGN_IN_CANCELLED && error.code !== statusCodes.IN_PROGRESS) {
                showToast(ta.googleFail || "Google Sign-In Failed", "error");
            }
        }
    };

    if (step === 1) {
        return (
            <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
                <View style={tw`flex-1 justify-center p-6`}>
                    <TouchableOpacity onPress={() => setStep(0)} style={tw`absolute top-6 left-6 z-10 p-2`}>
                        <ArrowLeft size={24} color={colors.textSecondary} />
                    </TouchableOpacity>

                    <AuthHeader
                        title={ta.verifyEmail || "Verify Email"}
                        subtitle={ta.enterOtp?.replace('{email}', email) || `Enter code sent to ${email}`}
                        icon={Mail}
                    />

                    <View style={tw`gap-0`}>
                        <InputField
                            icon={Lock}
                            placeholder={ta.verifyCode || "CODE"}
                            value={otp}
                            onChangeText={setOtp}
                            maxLength={6}
                            keyboardType="number-pad"
                            style={[tw`text-center text-2xl font-black`, { letterSpacing: 8 }]}
                        />

                        <Button
                            title={ta.verifyCode || "Verify Code"}
                            onPress={handleVerify}
                            loading={isSubmitting}
                        />
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={tw`flex-grow justify-center p-6`} showsVerticalScrollIndicator={false}>
                <AuthHeader
                    title={ta.createAccount || "Create Account"}
                    subtitle={ta.joinFarmers || "Join thousands of smart farmers"}
                    icon={User}
                />

                <View style={tw`gap-0`}>
                    <InputField
                        icon={User}
                        placeholder={ta.fullNamePlaceholder || "Full Name"}
                        value={name}
                        onChangeText={setName}
                    />

                    <InputField
                        icon={Mail}
                        placeholder={ta.emailPlaceholder || "Email address"}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <InputField
                        icon={Lock}
                        placeholder={ta.passwordPlaceholder || "Password"}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <InputField
                        icon={Lock}
                        placeholder={ta.confirmPasswordPlaceholder || "Confirm Password"}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                    />

                    <Button
                        title={ta.signUp || "Sign Up"}
                        onPress={handleRegister}
                        loading={isSubmitting}
                    />

                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={[tw`text-center mt-4 font-semibold`, { color: colors.textSecondary }]}>
                            {ta.alreadyAccount || "Already have an account?"} <Text style={[tw`font-black`, { color: colors.signIn || "Sign in" }]}>{ta.signIn || "Sign in"}</Text>
                        </Text>
                    </TouchableOpacity>

                    <View style={tw`flex-row items-center my-8`}>
                        <View style={[tw`flex-1 h-px`, { backgroundColor: colors.border }]} />
                        <Text style={[tw`mx-5 text-xs font-black`, { color: colors.textSecondary }]}>{ta.or || "OR"}</Text>
                        <View style={[tw`flex-1 h-px`, { backgroundColor: colors.border }]} />
                    </View>

                    <TouchableOpacity
                        style={[tw`flex-row items-center justify-center p-4.5 border rounded-2xl mb-4`, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        onPress={handleGoogleLogin}
                    >
                        <Text style={[tw`text-base font-extrabold`, { color: colors.text }]}>{ta.continueWithGoogle || "Sign up with Google"}</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default RegisterScreen;
