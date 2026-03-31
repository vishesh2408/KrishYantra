import { forwardRef, memo } from 'react';

const Input = memo(forwardRef(({
    label,
    id,
    name,
    type = 'text',
    error,
    icon: Icon,
    className = '',
    containerClassName = '',
    ...props
}, ref) => {
    return (
        <div className={`space-y-1 ${containerClassName}`}>
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                </label>
            )}
            <div className="relative">
                {Icon && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon className="h-5 w-5 text-slate-400" />
                    </div>
                )}
                <input
                    ref={ref}
                    id={id}
                    name={name}
                    type={type}
                    className={`appearance-none rounded-xl relative block w-full px-3 py-3 border 
                    ${error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-slate-300 focus:ring-emerald-500 focus:border-emerald-500'} 
                    placeholder-slate-400 text-slate-900 focus:outline-none focus:z-10 sm:text-sm transition-colors ${Icon ? 'pl-10' : ''} ${className}`}
                    {...props}
                />
            </div>
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
        </div>
    );
}));

Input.displayName = 'Input';

export default Input;
