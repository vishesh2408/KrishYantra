import { useState, useEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Navbar from '../../../components/layout/Navbar';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import { Leaf, Lock, Mail, ShieldCheck, User, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../../../context/ToastContext';
import { useLanguage } from '../../../context/LanguageContext';

const Login = () => {
    const { translations, language } = useLanguage();
    const t = translations?.auth || {};

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, loginWithGoogle, error, user } = useAuth();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [roleSelection, setRoleSelection] = useState(null);

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                navigate('/admin');
            } else if (user.role === 'agronomist') {
                navigate('/agronomist');
            } else {
                navigate('/dashboard');
            }
        }
    }, [user, navigate]);

    const [googleCredential, setGoogleCredential] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Clear google credential to force email/password
        setGoogleCredential(null);
        const res = await login({ email, password });
        setIsSubmitting(false);

        if (res.selectionRequired) {
            setRoleSelection(res.roles);
        } else if (res.success) {
            showToast(t.loginSuccess || "Login Successful", "success");
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setIsSubmitting(true);
        const res = await loginWithGoogle(credentialResponse.credential);
        setIsSubmitting(false);

        if (res.selectionRequired) {
            setGoogleCredential(credentialResponse.credential);
            setRoleSelection(res.roles);
        } else if (res.success) {
            showToast(t.googleSuccess || "Google Login Successful", "success");
        }
    };

    const handleRoleSelect = async (role) => {
        setIsSubmitting(true);
        let res;

        if (googleCredential) {
            // Google Login flow
            res = await loginWithGoogle(googleCredential, role);
        } else {
            // Email/Password flow
            res = await login({ email, password, role });
        }

        setIsSubmitting(false);
        if (res.success) {
            showToast(t.loginSuccess || "Login Successful", "success");
            setGoogleCredential(null);
            // Navigation handled by useEffect
        }
    };

    if (roleSelection) {
        return (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl relative z-10 overflow-hidden"
                >
                    <div className="text-center mb-8">
                        <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                            <Leaf className="text-emerald-600" size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.welcomeBack || "Welcome Back"}</h2>
                        <p className="text-slate-500">{t.selectProfile || "Select which profile you want to access"}</p>
                    </div>

                    <div className="space-y-4">
                        {roleSelection.map((role) => (
                            <button
                                key={role}
                                onClick={() => handleRoleSelect(role)}
                                className="w-full group relative flex items-center justify-between p-4 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 rounded-xl transition-all duration-300"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${role === 'agronomist' ? 'bg-purple-100 text-purple-600' :
                                        role === 'admin' ? 'bg-red-100 text-red-600' :
                                            'bg-emerald-100 text-emerald-600'
                                        }`}>
                                        {role === 'agronomist' ? <User size={20} /> :
                                            role === 'admin' ? <ShieldCheck size={20} /> :
                                                <Leaf size={20} />}
                                    </div>
                                    <div className="text-left">
                                        <div className="font-semibold text-slate-800 capitalize">{role}</div>
                                        <div className="text-xs text-slate-500">{t.accessDashboard?.replace('{role}', role) || `Access ${role} dashboard`}</div>
                                    </div>
                                </div>
                                <ArrowRight className="text-slate-400 group-hover:text-emerald-600 transition-colors" size={20} />
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => setRoleSelection(null)}
                        className="mt-6 w-full py-2 text-slate-400 hover:text-slate-600 text-sm transition-colors"
                    >
                        {t.backToLogin || "Back to Login"}
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">

            <div className="flex-grow pt-20 flex items-center justify-center px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                            <Lock className="text-emerald-600" size={24} />
                        </div>
                        <h2 className="text-center text-3xl font-extrabold text-slate-900">
                            {t.signInTitle || "Sign in to your account"}
                        </h2>
                        <p className="mt-2 text-center text-sm text-slate-500">
                            {t.noAccount || "Don't have an account?"}{' '}
                            <Link to="/register" className="font-medium text-emerald-600 hover:text-emerald-500">
                                {t.registerNow || "register now"}
                            </Link>
                        </p>
                    </div>
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md" role="alert">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}
                        <div className="space-y-4">
                            <Input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                placeholder={t.email || "Email address"}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                icon={Mail}
                            />

                            <Input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                placeholder={t.password || "Password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                icon={Lock}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <Link to="/forgot-password" className="font-medium text-emerald-600 hover:text-emerald-500">
                                    {t.forgotPassword || "Forgot your password?"}
                                </Link>
                            </div>
                        </div>

                        <div>
                            <Button
                                type="submit"
                                isLoading={isSubmitting}
                                icon={Lock}
                                size="lg"
                            >
                                {isSubmitting ? (t.loggingIn || "Logging in...") : (t.signInBtn || "Sign in")}
                            </Button>
                        </div>
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">{t.orContinue || 'Or continue with'}</span>
                            </div>
                        </div>

                        <div className="flex justify-center w-full">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => {
                                    console.log('Login Failed');
                                }}
                                theme="outline"
                                size="large"
                                width="368px"  // approximate width of full-width button
                            />
                        </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-100">
                         <div className="flex flex-col items-center gap-2">
                             <p className="text-xs text-slate-400 font-medium">{t.reviewerNote || 'App reviewer or curious user?'}</p>
                             <button 
                                 onClick={() => {
                                     setEmail('tester@krishyantra.ai');
                                     setPassword('Tester@123');
                                     showToast(t.demoFilled || 'Demo credentials auto-filled!', 'info');
                                 }}
                                 className="text-sm font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl transition-all border border-emerald-100 animate-pulse"
                             >
                                 🧪 {t.switchDemo || 'Switch to Demo Mode'}
                             </button>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
