import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import { Lock } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { useLanguage } from '../../../context/LanguageContext';

const ResetPassword = () => {
    const { translations } = useLanguage();
    const t = translations?.auth || {};
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { resettoken } = useParams();
    const { resetPassword, error } = useAuth();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { showToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            showToast(t.passwordsNotMatch || "Passwords don't match", 'error');
            return;
        }
        setIsSubmitting(true);
        const res = await resetPassword(resettoken, password);
        setIsSubmitting(false);
        if (res.success) {
            navigate('/login');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-[#1e293b] p-10 rounded-xl shadow-2xl border border-slate-700">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
                        {t.setNewPassword || "Set New Password"}
                    </h2>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-900/50 border-l-4 border-red-500 p-4" role="alert">
                            <p className="text-sm text-red-200">{error}</p>
                        </div>
                    )}
                    <div className="rounded-md shadow-sm space-y-4">
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            required
                            placeholder={t.newPassword || "New Password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            icon={Lock}
                            className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                        <Input
                            id="confirm-password"
                            name="confirm-password"
                            type="password"
                            required
                            placeholder={t.confirmPassword || "Confirm New Password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            icon={Lock}
                            className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                    </div>

                    <div>
                        <Button
                            type="submit"
                            isLoading={isSubmitting}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                        >
                            {t.resetPasswordBtn || "Reset Password"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
