'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCompactNumber, formatCurrency } from '@/lib/format';

type Point = { mes: string; total: number };

type TendenciaAreaChartProps = {
  data: Point[];
};

const monthLabels = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

function formatLabel(value: string): string {
  const [, month] = value.split('-');
  const idx = Number.parseInt(month ?? '1', 10) - 1;
  return monthLabels[idx] ?? value;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-xs text-slate-500">Acumulado</p>
      <p className="text-sm font-bold text-accent">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export function TendenciaAreaChart({ data }: TendenciaAreaChartProps) {
  let accumulator = 0;
  const cumulative = data.map((d) => {
    accumulator += d.total;
    return { ...d, acumulado: accumulator, label: formatLabel(d.mes) };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendencia acumulada</CardTitle>
        <p className="text-xs text-slate-500">Crecimiento de ingresos en el tiempo</p>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={cumulative} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAcumulado" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF8C00" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#FF8C00" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => formatCompactNumber(v)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="acumulado"
              stroke="#FF8C00"
              strokeWidth={2.5}
              fill="url(#colorAcumulado)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}