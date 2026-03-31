import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
            <h1 className="text-9xl font-black text-emerald-900/10">404</h1>
            <div className="absolute flex flex-col items-center">
                <p className="text-2xl font-bold text-slate-800 mb-2">Page Not Found</p>
                <p className="text-slate-500 mb-8 text-center max-w-sm">
                    The page you are looking for does not exist or has been moved.
                </p>
                <Link
                    to="/"
                    className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
                >
                    Go Home
                </Link>
            </div>
        </div>
    );
};

export default NotFound;
