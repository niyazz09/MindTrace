import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "bg-[#111111] border border-[#1E1E1E] rounded-2xl shadow-soft p-5 md:p-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  subtextColor?: string;
  className?: string;
}

export function StatCard({ label, value, subtext, subtextColor = "#A1A1AA", className }: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-[#111111] border border-[#1E1E1E] rounded-xl p-4 flex flex-col justify-between min-h-[102px]",
        className
      )}
    >
      <span className="text-[10px] font-semibold text-[#525252] uppercase tracking-wide">{label}</span>
      <p className="text-2xl font-bold text-[#FAFAFA] mt-1">{value}</p>
      {subtext && (
        <p className="text-[9px] mt-1" style={{ color: subtextColor }}>
          {subtext}
        </p>
      )}
    </div>
  );
}
