import React from 'react';
import { Link } from 'react-router-dom';

const FeatureCard = React.memo(({ title, desc, icon, to }) => {
    const Content = () => (
        <>
            <div className="bg-slate-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-white group-hover:scale-110 transition-all duration-300">
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
            <p className="text-slate-500 leading-relaxed">{desc}</p>
        </>
    );

    const className = "block p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-emerald-100/40 transition-all group cursor-pointer";

    if (to) {
        return (
            <Link to={to} className={className}>
                <Content />
            </Link>
        );
    }

    return (
        <div className={className}>
            <Content />
        </div>
    );
});

export default FeatureCard;
