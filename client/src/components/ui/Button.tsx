import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const base = 'inline-flex items-center justify-center font-bold tracking-tight transition-all duration-200 cursor-pointer select-none border-none';

  const variants: Record<string, string> = {
    primary: 'bg-black text-white hover:bg-zinc-800 hover:scale-[0.98] active:scale-95',
    secondary: 'bg-zinc-100 text-black hover:bg-zinc-200 active:bg-zinc-300',
    ghost: 'bg-transparent text-black hover:bg-zinc-100 active:bg-zinc-200',
  };

  const sizes: Record<string, string> = {
    sm: 'px-3 py-2 text-sm rounded-lg',
    md: 'px-5 py-3 text-base rounded-lg',
    lg: 'px-8 py-3.5 text-lg rounded-xl',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabled || isLoading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Loading
        </span>
      ) : (
        children
      )}
    </button>
  );
};
