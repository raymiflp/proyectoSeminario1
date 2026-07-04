'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type KpiCardProps = {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: number;
  hint?: string;
  accent?: 'primary' | 'accent' | 'emerald' | 'violet';
};

const accentClasses: Record<NonNullable<KpiCardProps['accent']>, string> = {
  primary: 'bg-primary-50 text-primary',
  accent: 'bg-accent-50 text-accent',
  emerald: 'bg-emerald-50 text-emerald-700',
  violet: 'bg-violet-50 text-violet-700',
};

export function KpiCard({ label, value, icon, trend, hint, accent = 'primary' }: KpiCardProps) {
  const isPositive = (trend ?? 0) >= 0;
  const showTrend = typeof trend === 'number';

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="flex items-start justify-between gap-4 p-6">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
          {showTrend ? (
            <div className="flex items-center gap-1 pt-1">
              {isPositive ? (
                <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5 text-red-600" />
              )}
              <span
                className={cn(
                  'text-xs font-semibold',
                  isPositive ? 'text-emerald-600' : 'text-red-600',
                )}
              >
                {Math.abs(trend as number).toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500">vs mes anterior</span>
            </div>
          ) : null}
        </div>
        <div className={cn('flex h-11 w-11 items-center justify-center rounded-lg', accentClasses[accent])}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}