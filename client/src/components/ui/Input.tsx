import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  icon,
  error,
  className = '',
  id,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-bold text-black tracking-tight mb-2">
          {label}
        </label>
      )}
      <div className="relative flex items-center bg-zinc-100 rounded-lg group focus-within:bg-white focus-within:ring-2 focus-within:ring-black transition-colors duration-200">
        {icon && (
          <div className="pl-4 flex items-center justify-center pointer-events-none text-zinc-900">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`
            w-full bg-transparent text-black font-medium text-base
            py-3.5 pr-4 placeholder:text-zinc-500
            focus:outline-none
            ${icon ? 'pl-3' : 'pl-4'}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600 font-semibold">{error}</p>}
    </div>
  );
};
