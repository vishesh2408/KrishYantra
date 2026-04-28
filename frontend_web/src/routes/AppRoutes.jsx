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
const PrivacyPolicy = lazy(() => import('../pages/legal/PrivacyPolicy'));
const DataSafety = lazy(() => import('../pages/legal/DataSafety'));
const TermsOfService = lazy(() => import('../pages/legal/TermsOfService'));
const TargetAudience = lazy(() => import('../pages/legal/TargetAudience'));
const AccountDeletion = lazy(() => import('../pages/legal/AccountDeletion'));
const FAQ = lazy(() => import('../pages/legal/FAQ'));
const Capabilities = lazy(() => import('../pages/legal/Capabilities'));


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
                    <Route path="/landing" element={<Dashboard />} />
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/dashboard" element={<Dashboard />} />

                    {/* Feature Routes - AI Tools Consolidated (Protected Access) */}
                    <Route path="/ai-tools" element={<ProtectedRoute><AiToolsPage /></ProtectedRoute>} />
                    <Route path="/crop-advisor" element={<ProtectedRoute><AiToolsPage /></ProtectedRoute>} />
                    <Route path="/fertilizer-advisor" element={<ProtectedRoute><AiToolsPage /></ProtectedRoute>} />
                    <Route path="/yield-predictor" element={<ProtectedRoute><AiToolsPage /></ProtectedRoute>} />
                    <Route path="/disease-detection" element={<ProtectedRoute><AiToolsPage /></ProtectedRoute>} />

                    <Route path="/precision-farming" element={<ProtectedRoute><PrecisionFarming /></ProtectedRoute>} />
                    <Route path="/market-insights" element={<ProtectedRoute><MarketInsights /></ProtectedRoute>} />

                    {/* Protected User Action Routes */}
                    <Route path="/my-plots" element={<ProtectedRoute><MyPlots /></ProtectedRoute>} />
                    <Route path="/history" element={<ProtectedRoute><MyHistory /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                    <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />

                    {/* Legal Routes - Public */}
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/data-safety" element={<DataSafety />} />
                    <Route path="/terms-of-service" element={<TermsOfService />} />
                    <Route path="/target-audience" element={<TargetAudience />} />
                    <Route path="/delete-account" element={<AccountDeletion />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/capabilities" element={<Capabilities />} />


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
