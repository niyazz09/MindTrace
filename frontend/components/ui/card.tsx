import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "bg-card border border-border rounded-2xl shadow-soft p-5 md:p-6 text-foreground",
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

export function StatCard({ label, value, subtext, subtextColor, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-card border border-border rounded-xl p-4 flex flex-col justify-between min-h-[102px] text-foreground",
        className
      )}
    >
      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">{label}</span>
      <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
      {subtext && (
        <p className="text-[9px] mt-1 text-muted-foreground">
          {subtext}
        </p>
      )}
    </div>
  );
}
