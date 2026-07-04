'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCompactNumber, formatCurrency } from '@/lib/format';

type Producto = { nombre: string; cantidad: number; ingresos: number };

type TopProductosBarChartProps = {
  data: Producto[];
};

const PALETTE = ['#003366', '#0a4d8c', '#1565b3', '#207ed9', '#3399ff', '#66b3ff', '#99ccff', '#b3d9ff', '#cce6ff', '#e0f0ff'];

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Producto }> }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-700">{item.nombre}</p>
      <p className="text-xs text-slate-500">{item.cantidad} unidades</p>
      <p className="text-sm font-bold text-accent">{formatCurrency(item.ingresos)}</p>
    </div>
  );
}

export function TopProductosBarChart({ data }: TopProductosBarChartProps) {
  const truncated = data.map((d) => ({
    ...d,
    shortName: d.nombre.length > 18 ? `${d.nombre.slice(0, 18)}…` : d.nombre,
  }));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top 10 productos más vendidos</CardTitle>
        <p className="text-xs text-slate-500">Por unidades vendidas</p>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={truncated} layout="vertical" margin={{ top: 5, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
            <XAxis
              type="number"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => formatCompactNumber(v)}
            />
            <YAxis
              type="category"
              dataKey="shortName"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
            <Bar dataKey="cantidad" radius={[0, 6, 6, 0]}>
              {truncated.map((_, idx) => (
                <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}