import React, { useState, useContext, useCallback } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import AuthContext from '../features/auth/context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, User, ShieldCheck, Leaf, ArrowRight } from 'lucide-react-native';
import InputField from '../components/common/InputField';
import Button from '../components/common/Button';
import AuthHeader from '../features/auth/components/AuthHeader';
import GoogleIcon from '../components/common/GoogleIcon';
import { useTheme } from '../context/ThemeContext';
import tw from 'twrnc';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, loginWithGoogle } = useContext(AuthContext);
    const { colors, isDark } = useTheme();
    const { showToast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [roleSelection, setRoleSelection] = useState(null);

    const [googleIdToken, setGoogleIdToken] = useState(null);

    const handleLogin = useCallback(async () => {
        if (!email || !password) {
            showToast("Please fill in all fields", "error");
            return;
        }
        setIsSubmitting(true);
        setGoogleIdToken(null);
        const res = await login({ email, password });
        setIsSubmitting(false);

        if (res.selectionRequired) {
            setRoleSelection(res.roles);
        } else if (res.success) {
            showToast("Login Successful", "success");
            const role = res.user?.role;
            if (role === 'admin') navigation.replace('Admin');
            else if (role === 'agronomist') navigation.replace('Agronomist');
            else navigation.replace('MainTabs');
        } else {
            showToast(res.error, "error");
        }
    }, [email, password, login, navigation, showToast]);

    const handleRoleSelect = useCallback(async (role) => {
        setIsSubmitting(true);
        let res;

        if (googleIdToken) {
            res = await loginWithGoogle(googleIdToken, role);
        } else {
            res = await login({ email, password, role });
        }

        setIsSubmitting(false);
        if (res.success) {
            setRoleSelection(null);
            setGoogleIdToken(null);
            if (role === 'admin') navigation.replace('Admin');
            else if (role === 'agronomist') navigation.replace('Agronomist');
            else navigation.replace('MainTabs');
        } else {
            showToast(res.error || "Failed to select role", "error");
        }
    }, [email, password, login, loginWithGoogle, googleIdToken, navigation]);

    const handleGoogleLogin = async () => {
        try {
            await GoogleSignin.hasPlayServices();
            try {
                await GoogleSignin.signOut();
            } catch (e) {
            }
            const userInfo = await GoogleSignin.signIn();
            const idToken = userInfo.data?.idToken;

            if (idToken) {
                setIsSubmitting(true);
                const res = await loginWithGoogle(idToken);
                setIsSubmitting(false);

                if (res.selectionRequired) {
                    setGoogleIdToken(idToken);
                    setRoleSelection(res.roles);
                } else if (res.success) {
                    showToast("Google Login Successful", "success");
                    const role = res.user?.role;
                    if (role === 'admin') navigation.replace('Admin');
                    else if (role === 'agronomist') navigation.replace('Agronomist');
                    else navigation.replace('MainTabs');
                } else {
                    showToast(res.error, "error");
                }
            } else {
                showToast("Google Sign-In failed: No ID Token", "error");
            }

        } catch (error) {
            if (error.code === statusCodes.SIGN_IN_CANCELLED) {
            } else if (error.code === statusCodes.IN_PROGRESS) {
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                showToast("Play Services not available", "error");
            } else {
                showToast("Google Sign-In Error: " + error.message, "error");
            }
        }
    };

    return (
        <SafeAreaView style={[tw`flex-1`, { backgroundColor: colors.background }]}>
            <View style={tw`flex-1 justify-center p-6`}>
                <AuthHeader
                    title="Welcome Back"
                    subtitle="Sign in to your account"
                    icon={Lock}
                />

                <View style={tw`gap-0`}>
                    <InputField
                        icon={Mail}
                        placeholder="Email address"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <InputField
                        icon={Lock}
                        placeholder="Password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <TouchableOpacity
                        onPress={() => navigation.navigate('ForgotPassword')}
                        style={tw`self-end mb-2`}
                    >
                        <Text style={tw`text-emerald-600 text-sm font-bold`}>
                            Forgot Password?
                        </Text>
                    </TouchableOpacity>

                    <Button
                        title="Sign In"
                        onPress={handleLogin}
                        loading={isSubmitting}
                    />

                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={[tw`text-center mt-4 font-semibold`, { color: colors.textSecondary }]}>
                            Don't have an account? <Text style={[tw`font-black`, { color: colors.primary }]}>Sign up</Text>
                        </Text>
                    </TouchableOpacity>

                    <View style={tw`flex-row items-center my-4`}>
                        <View style={[tw`flex-1 h-px`, { backgroundColor: colors.border }]} />
                        <Text style={[tw`mx-5 text-xs font-black`, { color: colors.textSecondary }]}>OR</Text>
                        <View style={[tw`flex-1 h-px`, { backgroundColor: colors.border }]} />
                    </View>

                    <TouchableOpacity
                        style={[tw`flex-row items-center justify-center gap-3 p-4.5 border rounded-2xl mb-2`, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        onPress={handleGoogleLogin}
                    >
                        <GoogleIcon size={24} />
                        <Text style={[tw`text-base font-extrabold`, { color: colors.text }]}>Continue with Google</Text>
                    </TouchableOpacity>

                    {/* Demo Mode Button */}
                    <View style={tw`mt-2 items-center gap-1.5`}>
                        <Text style={[tw`text-[10px] font-bold`, { color: colors.textSecondary }]}>App reviewer or curious user?</Text>
                        <TouchableOpacity 
                            onPress={() => {
                                setEmail('tester@krishyantra.ai');
                                setPassword('Tester@123');
                                showToast('Demo credentials auto-filled!', 'info');
                            }}
                            style={[tw`px-3 py-1.5 rounded-xl border border-dashed`, { borderColor: colors.primary, backgroundColor: isDark ? '#064E3B20' : '#D1FAE5' }]}
                        >
                            <Text style={[tw`text-[13px] font-black`, { color: colors.primary }]}>🧪 Switch to Demo Mode</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Role Selection Modal */}
            <Modal
                visible={!!roleSelection}
                transparent={true}
                animationType="fade"
            >
                <View style={tw`flex-1 bg-slate-900/60 justify-center p-6`}>
                    <View style={[tw`rounded-[32px] p-8 shadow-xl elevation-10`, { backgroundColor: colors.surface }]}>
                        <Text style={[tw`text-2xl font-black text-center mb-1`, { letterSpacing: -1, color: colors.text }]}>Select Account</Text>
                        <Text style={[tw`text-center mb-8 font-semibold`, { color: colors.textSecondary }]}>Choose which profile to access</Text>

                        <View style={tw`gap-3.5`}>
                            {roleSelection?.map((role) => (
                                <TouchableOpacity
                                    key={role}
                                    style={[tw`flex-row items-center p-5 border rounded-3xl`, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
                                    onPress={() => handleRoleSelect(role)}
                                >
                                    <View style={[tw`w-11 h-11 rounded-full justify-center items-center mr-4`,
                                    role === 'admin' ? { backgroundColor: isDark ? '#450a0a' : '#FEE2E2' } :
                                        role === 'agronomist' ? { backgroundColor: isDark ? '#2E1065' : '#EDE9FE' } :
                                            { backgroundColor: isDark ? '#064E3B' : '#D1FAE5' }
                                    ]}>
                                        {role === 'admin' ? <ShieldCheck size={20} color={isDark ? '#EF4444' : '#DC2626'} /> :
                                            role === 'agronomist' ? <User size={20} color={isDark ? '#A78BFA' : '#7C3AED'} /> :
                                                <Leaf size={20} color="#059669" />}
                                    </View>
                                    <View style={tw`flex-1`}>
                                        <Text style={[tw`text-lg font-black capitalize`, { color: colors.text }]}>{role}</Text>
                                        <Text style={[tw`text-[13px] font-semibold`, { color: colors.textSecondary }]}>Access {role} dashboard</Text>
                                    </View>
                                    <ArrowRight size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TouchableOpacity onPress={() => setRoleSelection(null)} style={tw`mt-8 items-center`}>
                            <Text style={[tw`font-black`, { color: colors.textSecondary }]}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

export default LoginScreen;
