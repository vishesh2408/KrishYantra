import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { Suspense } from 'react';
import ChatAssistant from '../common/ChatAssistant';
import SkeletonLoader from '../common/SkeletonLoader';

const MainLayout = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900 flex flex-col transition-colors duration-300">
            <Navbar />
            <div className="flex-1">
                <Suspense fallback={
                    <div className="max-w-5xl mx-auto px-6 pt-24">
                        <SkeletonLoader count={4} />
                    </div>
                }>
                    <Outlet />
                </Suspense>
            </div>
            <Footer />
            <ChatAssistant />
        </div>
    );
};

export default MainLayout;
