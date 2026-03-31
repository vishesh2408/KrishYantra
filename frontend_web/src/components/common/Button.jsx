import { forwardRef, memo } from 'react';
import { Loader2 } from 'lucide-react';

const Button = memo(forwardRef(({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled,
    className = '',
    icon: Icon,
    ...props
}, ref) => {

    const baseStyles = "relative inline-flex items-center justify-center font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed";

    const variants = {
        primary: "text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 focus:ring-emerald-500 border border-transparent",
        secondary: "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 focus:ring-slate-500 shadow-sm",
        danger: "text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200 focus:ring-red-500 border border-transparent",
        ghost: "text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 bg-transparent"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs rounded-lg",
        md: "px-4 py-2.5 text-sm rounded-xl",
        lg: "px-6 py-3 text-base rounded-2xl w-full"
    };

    return (
        <button
            ref={ref}
            disabled={disabled || isLoading}
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {isLoading && (
                <span className="absolute left-4 inset-y-0 flex items-center">
                    <Loader2 className="h-4 w-4 animate-spin" />
                </span>
            )}
            {!isLoading && Icon && (
                <span className="absolute left-4 inset-y-0 flex items-center">
                    <Icon className="h-4 w-4 md:h-5 md:w-5 group-hover:text-white" />
                </span>
            )}
            <span className={isLoading || Icon ? "pl-6" : ""}>{children}</span>
        </button>
    );
}));

Button.displayName = 'Button';

export default Button;
