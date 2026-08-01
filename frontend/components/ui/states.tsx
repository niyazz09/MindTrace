import React from 'react';
import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingSpinner({ className }: { className?: string }) {
  return <Loader2 className={cn("w-5 h-5 animate-spin text-[#16C47F]", className)} />;
}

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-[#1A1A1A]/80 border border-[#1E1E1E]/40 rounded-xl animate-pulse", className)}
      {...props}
    />
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ 
  title = "Connection Failure", 
  description, 
  onRetry, 
  className 
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "bg-[#111111] border border-[#1E1E1E] rounded-2xl p-8 text-center max-w-lg mx-auto space-y-4 shadow-soft-lg",
        className
      )}
    >
      <div className="inline-flex bg-rose-500/10 p-3.5 rounded-full text-rose-500 border border-rose-500/10">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h3 className="text-sm font-bold text-[#FAFAFA] tracking-tight">{title}</h3>
      <p className="text-xs text-[#A1A1AA] leading-relaxed max-w-sm mx-auto">
        {description}
      </p>
      {onRetry && (
        <div className="pt-2">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-semibold text-xs rounded-lg transition-all cursor-pointer shadow-sm focus:outline-none"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Connection
          </button>
        </div>
      )}
    </div>
  );
}

interface EmptyStateProps {
  message: string;
  actionNode?: React.ReactNode;
  className?: string;
}

export function EmptyState({ message, actionNode, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "text-center py-8 px-6 border border-dashed border-[#1E1E1E] rounded-xl bg-[#090909]/40 flex flex-col items-center justify-center space-y-3",
        className
      )}
    >
      <Inbox className="w-6 h-6 text-[#525252]" />
      <p className="text-xs text-[#A1A1AA] italic leading-relaxed max-w-xs">
        {message}
      </p>
      {actionNode && <div className="pt-1">{actionNode}</div>}
    </div>
  );
}
