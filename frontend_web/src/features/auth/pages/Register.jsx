import { useState, useEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Navbar from '../../../components/layout/Navbar';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import { Mail, Lock, User } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { useLanguage } from '../../../context/LanguageContext';

const Register = () => {
    const { translations } = useLanguage();
    const t = translations?.auth || {};
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState(null);
    const [role] = useState('farmer'); // Default role
    const { register, verifyEmail, loginWithGoogle, error, user } = useAuth();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 0: Register Form, 1: OTP and Wait
    const [step, setStep] = useState(0);
    const [otp, setOtp] = useState('');

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setPasswordError(null);
        if (password !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }
        setIsSubmitting(true);
        const res = await register({ name, email, password, role });
        setIsSubmitting(false);
        if (res.success) {
            showToast(t.registrationSuccess || "Registration successful! Please check your email for the OTP.", "success");
            setStep(1);
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const res = await verifyEmail(email, otp);
        setIsSubmitting(false);
        if (res.success) {
            showToast(t.emailVerified || "Email verified and account created!", "success");
            navigate('/dashboard');
        }
    }

    const handleGoogleSuccess = async (credentialResponse) => {
        setIsSubmitting(true);
        const res = await loginWithGoogle(credentialResponse.credential);
        setIsSubmitting(false);

        if (res.success) {
            showToast(t.googleSuccess || "Google Sign-up Successful", "success");
            // Navigation handled by useEffect
        }
    };

    if (step === 1) {
        return (
            <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
                <Navbar />
                <div className="flex-grow pt-20 flex items-center justify-center px-4 sm:px-6 lg:px-8">
                    <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-sm border border-slate-100">
                        <div>
                            <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                                <Mail className="text-emerald-600" size={24} />
                            </div>
                            <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900">
                                {t.verifyEmail || "Verify Email"}
                            </h2>
                            <p className="mt-2 text-center text-sm text-slate-500">
                                {t.verificationSent?.replace('{email}', email) || `We sent a code to ${email}. Please enter it below.`}
                            </p>
                        </div>
                        <form className="mt-8 space-y-6" onSubmit={handleOtpSubmit}>
                            {error && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md" role="alert">
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            )}
                            <div className="space-y-4">
                                <Input
                                    id="otp"
                                    name="otp"
                                    type="text"
                                    required
                                    placeholder="CODE"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    maxLength={6}
                                    icon={Lock}
                                    className="tracking-[1em] text-center text-xl font-mono uppercase"
                                />
                            </div>

                            <div>
                                <Button
                                    type="submit"
                                    isLoading={isSubmitting}
                                    icon={Lock}
                                    size="lg"
                                >
                                    {t.verifyCodeBtn || "Verify Code"}
                                </Button>
                            </div>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => setStep(0)}
                                    className="mt-2 text-sm text-emerald-600 hover:text-emerald-500 font-medium"
                                >
                                    {t.backToSignUp || "Back to sign up"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
            <div className="flex-grow pt-20 flex items-center justify-center px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                            <User className="text-emerald-600" size={24} />
                        </div>
                        <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900">
                            {t.createAccount || "Create your account"}
                        </h2>
                        <p className="mt-2 text-center text-sm text-slate-500">
                            {t.joinFarmers || "Join thousands of smart farmers today"}
                        </p>
                    </div>
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md" role="alert">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}
                        {passwordError && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md" role="alert">
                                <p className="text-sm text-red-700">{passwordError}</p>
                            </div>
                        )}
                        <div className="space-y-4">
                            <Input
                                id="name"
                                name="name"
                                type="text"
                                required
                                placeholder={t.fullName || "Full Name"}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                icon={User}
                            />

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
                                autoComplete="new-password"
                                required
                                placeholder={t.password || "Password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                icon={Lock}
                            />

                            <Input
                                id="confirm-password"
                                name="confirm-password"
                                type="password"
                                autoComplete="new-password"
                                required
                                placeholder={t.confirmPassword || "Confirm Password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                icon={Lock}
                            />
                        </div>

                        <div>
                            <Button
                                type="submit"
                                isLoading={isSubmitting}
                                icon={User}
                                size="lg"
                            >
                                {t.signUpBtn || "Sign up"}
                            </Button>
                        </div>

                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">{t.orContinue || "Or continue with"}</span>
                            </div>
                        </div>

                        <div className="flex justify-center w-full">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => {
                                    console.log('Signup Failed');
                                }}
                                theme="outline"
                                size="large"
                                width="368px"
                            />
                        </div>
                        <div className="text-center">
                            <p className="mt-2 text-sm text-slate-500">
                                {t.alreadyAccount || "Already have an account?"}{' '}
                                <Link to="/login" className="font-medium text-emerald-600 hover:text-emerald-500">
                                    {t.signInBtn || "Sign in"}
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
