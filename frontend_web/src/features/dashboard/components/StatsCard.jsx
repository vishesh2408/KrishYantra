const StatsCard = ({ label, value, icon, className = '' }) => {
    return (
        <div className={`p-6 rounded-2xl shadow-sm border flex items-center gap-4 ${className}`}>
            <div className="p-3 bg-slate-50 rounded-xl">
                {icon}
            </div>
            <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm opacity-80">{label}</p>
            </div>
        </div>
    );
};

export default StatsCard;
