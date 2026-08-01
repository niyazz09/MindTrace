import React from 'react';
import { cn } from '@/lib/utils';

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glow?: boolean;
}

export function PageContainer({ children, className, glow = true, ...props }: PageContainerProps) {
  return (
    <div
      className={cn(
        "min-h-screen bg-background text-foreground relative overflow-hidden flex flex-col",
        className
      )}
      {...props}
    >
      {/* Decorative calm background glow */}
      {glow && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[350px] bg-brand/5 rounded-full blur-[100px] pointer-events-none" />
      )}
      <div className="relative z-10 flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, action, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col md:flex-row justify-between md:items-end gap-3.5 mb-6 pb-5 border-b border-border", className)}>
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-foreground">{title}</h1>
        {description && (
          <p className="text-xs text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
