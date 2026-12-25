import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Package,
  Star,
  Store as StoreIcon,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { OrderStatus, StoreStatus, ToastMessage } from '../../types';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = '',
  fallbackTitle,
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 p-4 text-center text-slate-400 ${containerClassName}`}
      >
        <StoreIcon className="mb-2 h-7 w-7 stroke-[1.5] text-slate-300" />
        {fallbackTitle && (
          <span className="max-w-[160px] truncate text-xs font-medium text-slate-500">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
      loading="lazy"
    />
  );
};

export const StarRating: React.FC<{
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
}> = ({ rating, count, size = 'sm' }) => {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-600 tabular-nums">
      <Star className={`${iconClass} fill-amber-400 text-amber-400`} aria-hidden="true" />
      <span className="font-semibold text-slate-800">{rating.toFixed(1)}</span>
      {typeof count === 'number' && <span className="text-slate-400">({count})</span>}
    </span>
  );
};

export const OrderStatusLabel: React.FC<{
  status: OrderStatus;
  label: string;
}> = ({ status, label }) => {
  const config: Record<OrderStatus, { color: string; Icon: React.ElementType }> = {
    pending: { color: 'text-amber-700', Icon: Clock },
    confirmed: { color: 'text-blue-700', Icon: CheckCircle2 },
    packed: { color: 'text-indigo-700', Icon: Package },
    shipped: { color: 'text-sky-700', Icon: Truck },
    delivered: { color: 'text-emerald-700', Icon: CheckCircle2 },
    cancelled: { color: 'text-rose-700', Icon: XCircle },
  };
  const { color, Icon } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${color}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
};

export const StoreStatusLabel: React.FC<{
  status: StoreStatus;
  label: string;
}> = ({ status, label }) => {
  const config: Record<StoreStatus, { color: string; Icon: React.ElementType }> = {
    active: { color: 'text-emerald-700', Icon: CheckCircle2 },
    pending: { color: 'text-amber-700', Icon: Clock },
    suspended: { color: 'text-rose-700', Icon: AlertCircle },
    rejected: { color: 'text-slate-500', Icon: XCircle },
  };
  const { color, Icon } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${color}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
};

export const EmptyState: React.FC<{
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon: Icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/60 px-6 py-16 text-center">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 border border-slate-200">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </div>
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 rounded-lg bg-[#0b1528] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1c3154] whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
        aria-hidden="true"
      >
        <div className="aspect-[4/3] w-full animate-pulse bg-slate-100" />
        <div className="space-y-3 p-4">
          <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
          <div className="flex items-center justify-between pt-1">
            <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div
      className="fixed right-4 bottom-4 z-50 flex flex-col gap-2 sm:right-6 sm:bottom-6"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;
        const accent =
          toast.type === 'error'
            ? 'text-rose-400'
            : toast.type === 'info'
            ? 'text-sky-400'
            : 'text-emerald-400';

        return (
          <div
            key={toast.id}
            className="animate-mf-fade flex min-w-[260px] max-w-sm items-center justify-between gap-3 rounded-lg bg-[#0b1528] px-4 py-3 text-sm text-white shadow-lg"
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded p-1 text-slate-400 transition-colors hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
