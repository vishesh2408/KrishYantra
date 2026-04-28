import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Navbar from '../../../components/layout/Navbar';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import { Mail, ArrowLeft, Key, Lock } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { useLanguage } from '../../../context/LanguageContext';

const ForgotPassword = () => {
    const { translations } = useLanguage();
    const t = translations?.auth || {};
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [step, setStep] = useState(1);
    const [message, setMessage] = useState(null);
    const { forgotPassword, resetPassword, error } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage(null);
        const res = await forgotPassword(email);
        setIsSubmitting(false);
        if (res.success) {
            setMessage(t.otpSent || 'OTP sent to your email.');
            setStep(2);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const res = await resetPassword(email, otp, password);
        setIsSubmitting(false);
        if (res.success) {
            showToast(t.passwordResetSuccess || 'Password reset successful! Logging you in...', 'success');
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
            <div className="flex-grow pt-20 flex items-center justify-center px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                            <Mail className="text-emerald-600" size={24} />
                        </div>
                        <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-900">
                            {step === 1 ? (t.resetPassword || 'Reset Password') : (t.enterOtp || 'Enter OTP')}
                        </h2>
                        <p className="mt-2 text-center text-sm text-slate-500">
                            {step === 1 ? (t.resetPassDesc || 'Enter your email to receive a One-Time Password (OTP).') : (t.enterOtpDesc || 'Check your email for the OTP and set a new password.')}
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md" role="alert">
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}
                    {message && (
                        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-md" role="alert">
                            <p className="text-sm text-emerald-700">{message}</p>
                        </div>
                    )}

                    {step === 1 ? (
                        <form className="mt-8 space-y-6" onSubmit={handleSendOTP}>
                            <div className="space-y-4">
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    placeholder={t.email || "Email address"}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    icon={Mail}
                                />
                            </div>

                            <Button type="submit" isLoading={isSubmitting} size="lg">
                                {t.sendOtpBtn || "Send OTP"}
                            </Button>
                        </form>
                    ) : (
                        <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
                            <div className="space-y-4">
                                <Input
                                    id="otp"
                                    type="text"
                                    required
                                    placeholder={t.enterOtpPlaceholder || "Enter 6-digit OTP"}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    icon={Key}
                                />
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    placeholder={t.newPassword || "New Password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    icon={Lock}
                                    minLength="6"
                                />
                            </div>

                            <Button type="submit" isLoading={isSubmitting} size="lg">
                                {t.resetPasswordBtn || "Reset Password"}
                            </Button>

                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="w-full text-center text-sm text-emerald-600 hover:text-emerald-500 mt-2"
                            >
                                {t.resendOtp || "Resend OTP / Change Email"}
                            </button>
                        </form>
                    )}

                    <div className="flex items-center justify-center mt-6">
                        <Link to="/login" className="flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-500">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t.backToLogin || "Back to Login"}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
