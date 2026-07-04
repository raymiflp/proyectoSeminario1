'use client';

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatNumber } from '@/lib/format';

type Categoria = { categoria: string; total: number };

type CategoriaPieChartProps = {
  data: Categoria[];
};

const PALETTE = ['#003366', '#FF8C00', '#10b981', '#8b5cf6', '#ef4444', '#0ea5e9', '#f59e0b', '#ec4899'];

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Categoria & { percent?: number }; value: number; name: string }> }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const percent = item.payload.percent ?? 0;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-700">{item.name}</p>
      <p className="text-sm font-bold text-primary">{formatCurrency(item.value)}</p>
      <p className="text-[11px] text-slate-500">{percent.toFixed(1)}% del total</p>
    </div>
  );
}

export function CategoriaPieChart({ data }: CategoriaPieChartProps) {
  const total = data.reduce((acc, d) => acc + d.total, 0);
  const enriched = data.map((d) => ({
    ...d,
    percent: total > 0 ? (d.total / total) * 100 : 0,
  }));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribución por categoría</CardTitle>
        <p className="text-xs text-slate-500">Ingresos totales</p>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={enriched}
              dataKey="total"
              nameKey="categoria"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={2}
              stroke="#fff"
              strokeWidth={2}
            >
              {enriched.map((_, idx) => (
                <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              formatter={(value: string) => <span className="text-xs text-slate-600">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}