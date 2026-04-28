import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../features/auth/context/AuthContext';
import RadarLoader from '../components/common/RadarLoader';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-screen bg-white/20 backdrop-blur-xl">
                <RadarLoader />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />; // or unauthorized page
    }

    return children;
};

export default ProtectedRoute;
