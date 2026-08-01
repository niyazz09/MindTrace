import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  labelAction?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, labelAction, ...props }, ref) => {
    return (
      <div className="space-y-1.5 w-full">
        {(label || labelAction) && (
          <div className="flex justify-between items-center">
            {label && (
              <label className="text-xs font-semibold text-[#A1A1AA] tracking-wide select-none">
                {label}
              </label>
            )}
            {labelAction}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            "w-full text-xs border rounded-lg px-3.5 py-2.5 bg-[#1A1A1A] text-[#FAFAFA] placeholder-[#525252] focus:outline-none focus:ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed",
            error 
              ? "border-rose-500/50 focus:ring-rose-500 focus:border-rose-500" 
              : "border-[#1E1E1E] focus:ring-[#16C47F] focus:border-[#16C47F]",
            className
          )}
          {...props}
        />
        {error && (
          <span className="text-[10px] text-rose-500 block leading-none pt-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
