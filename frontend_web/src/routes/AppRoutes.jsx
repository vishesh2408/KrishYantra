import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Loader } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import ProtectedRoute from './ProtectedRoute';

// Lazy Load Pages
const Login = lazy(() => import('../features/auth/pages/Login'));
const Register = lazy(() => import('../features/auth/pages/Register'));
const ForgotPassword = lazy(() => import('../features/auth/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('../features/auth/pages/ResetPassword'));
const Dashboard = lazy(() => import('../features/dashboard/pages/Dashboard'));
const AdminDashboard = lazy(() => import('../features/dashboard/pages/AdminDashboard'));
const AgronomistDashboard = lazy(() => import('../features/dashboard/pages/AgronomistDashboard'));
const NotFound = lazy(() => import('../components/common/NotFound'));

// Feature Pages
const CropAdvisor = lazy(() => import('../pages/CropAdvisor'));
const YieldPredictor = lazy(() => import('../pages/YieldPredictor'));
const DiseaseDetection = lazy(() => import('../pages/DiseaseDetection'));
const PrecisionFarming = lazy(() => import('../pages/PrecisionFarming'));
const MarketInsights = lazy(() => import('../features/market/pages/MarketInsights'));
const MyHistory = lazy(() => import('../pages/MyHistory'));
const Profile = lazy(() => import('../pages/Profile'));
const Settings = lazy(() => import('../pages/Settings'));
const Analytics = lazy(() => import('../pages/Analytics'));
const AiToolsPage = lazy(() => import('../features/ai/pages/AiToolsPage'));
const MyPlots = lazy(() => import('../pages/MyPlots'));

import SkeletonLoader from '../components/common/SkeletonLoader';

// Loading Fallback
const PageLoader = () => (
    <div className="min-h-[60vh] max-w-5xl mx-auto px-6 pt-12">
        <SkeletonLoader count={4} />
    </div>
);

const AppRoutes = () => {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                <Route element={<MainLayout />}>
                    {/* Public Auth Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />

                    {/* Dashboard Routes */}
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/" element={<Dashboard />} />

                    {/* Feature Routes - AI Tools Consolidated */}
                    <Route path="/ai-tools" element={<AiToolsPage />} />
                    <Route path="/crop-advisor" element={<AiToolsPage />} />
                    <Route path="/fertilizer-advisor" element={<AiToolsPage />} />
                    <Route path="/yield-predictor" element={<AiToolsPage />} />
                    <Route path="/disease-detection" element={<AiToolsPage />} />

                    <Route path="/precision-farming" element={<PrecisionFarming />} />
                    <Route path="/market-insights" element={<MarketInsights />} />
                    <Route path="/my-plots" element={<MyPlots />} />
                    <Route path="/history" element={<MyHistory />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/analytics" element={<Analytics />} />

                    {/* Protected Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/agronomist"
                        element={
                            <ProtectedRoute allowedRoles={['agronomist']}>
                                <AgronomistDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* 404 Route */}
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </Suspense>
    );
};

export default AppRoutes;
