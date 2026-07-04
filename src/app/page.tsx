import { DollarSign, Users, Receipt, Package } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { KpiCard } from '@/components/charts/kpi-card';
import { VentasLineChart } from '@/components/charts/ventas-line-chart';
import { TopProductosBarChart } from '@/components/charts/top-productos-bar-chart';
import { CategoriaPieChart } from '@/components/charts/categoria-pie-chart';
import { TendenciaAreaChart } from '@/components/charts/tendencia-area-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/db';
import { formatCurrency, formatNumber } from '@/lib/format';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

type Resumen = {
  totalVentas: number;
  numeroClientes: number;
  ticketPromedio: number;
  productosVendidos: number;
  tendenciaPorcentaje: number;
};

async function getResumen(): Promise<Resumen> {
  const [aggVentas, numClientes, aggProductos, ventasEsteMes, ventasMesAnterior] = await Promise.all([
    prisma.venta.aggregate({ _sum: { total: true }, _count: { _all: true } }),
    prisma.cliente.count(),
    prisma.detalleVenta.aggregate({ _sum: { cantidad: true } }),
    prisma.venta.aggregate({
      where: {
        fecha: {
          gte: startOfMonth(new Date()),
          lte: endOfMonth(new Date()),
        },
      },
      _sum: { total: true },
    }),
    prisma.venta.aggregate({
      where: {
        fecha: {
          gte: startOfMonth(addMonths(new Date(), -1)),
          lte: endOfMonth(addMonths(new Date(), -1)),
        },
      },
      _sum: { total: true },
    }),
  ]);

  const totalVentas = aggVentas._sum.total ?? 0;
  const numeroVentas = aggVentas._count._all;
  const productosVendidos = aggProductos._sum.cantidad ?? 0;
  const ticketPromedio = numeroVentas > 0 ? totalVentas / numeroVentas : 0;
  const este = ventasEsteMes._sum.total ?? 0;
  const anterior = ventasMesAnterior._sum.total ?? 0;
  const trend = anterior > 0 ? ((este - anterior) / anterior) * 100 : 0;

  return {
    totalVentas,
    numeroClientes,
    ticketPromedio,
    productosVendidos,
    tendenciaPorcentaje: trend,
  };
}

async function getVentasPorMes() {
  const ventas = await prisma.venta.findMany({ select: { fecha: true, total: true } });
  const buckets = new Map<string, number>();
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets.set(key, 0);
  }
  for (const v of ventas) {
    const key = `${v.fecha.getFullYear()}-${String(v.fecha.getMonth() + 1).padStart(2, '0')}`;
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + v.total);
    }
  }
  return Array.from(buckets.entries()).map(([mes, total]) => ({
    mes,
    total: Math.round(total * 100) / 100,
  }));
}

async function getTopProductos() {
  const grouped = await prisma.detalleVenta.groupBy({
    by: ['productoId'],
    _sum: { cantidad: true, subtotal: true },
    orderBy: { _sum: { cantidad: 'desc' } },
    take: 10,
  });
  const productos = await prisma.producto.findMany({
    where: { id: { in: grouped.map((g) => g.productoId) } },
  });
  const map = new Map(productos.map((p) => [p.id, p]));
  return grouped.map((g) => {
    const p = map.get(g.productoId);
    return {
      nombre: p?.nombre ?? 'Desconocido',
      cantidad: g._sum.cantidad ?? 0,
      ingresos: Math.round((g._sum.subtotal ?? 0) * 100) / 100,
    };
  });
}

async function getPorCategoria() {
  const ventas = await prisma.venta.findMany({
    select: { total: true, detalles: { select: { producto: { select: { categoria: true } } } } },
  });
  const buckets = new Map<string, number>();
  for (const v of ventas) {
    for (const d of v.detalles) {
      const cat = d.producto.categoria;
      buckets.set(cat, (buckets.get(cat) ?? 0) + v.total / v.detalles.length);
    }
  }
  return Array.from(buckets.entries())
    .map(([categoria, total]) => ({ categoria, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
}

async function getRecientes() {
  const ventas = await prisma.venta.findMany({
    take: 8,
    orderBy: { fecha: 'desc' },
    include: {
      cliente: { select: { nombre: true } },
      detalles: { select: { cantidad: true } },
    },
  });
  return ventas.map((v) => ({
    id: v.id,
    cliente: v.cliente.nombre,
    total: v.total,
    fecha: v.fecha,
    productos: v.detalles.length,
    unidades: v.detalles.reduce((acc, d) => acc + d.cantidad, 0),
  }));
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}
function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

export default async function DashboardPage() {
  const [resumen, ventasMes, topProductos, porCategoria, recientes] = await Promise.all([
    getResumen(),
    getVentasPorMes(),
    getTopProductos(),
    getPorCategoria(),
    getRecientes(),
  ]);

  return (
    <>
      <Header title="Dashboard" subtitle="Resumen general del negocio" />
      <main className="space-y-6 p-6 md:p-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Total Ventas"
            value={formatCurrency(resumen.totalVentas)}
            icon={<DollarSign className="h-5 w-5" />}
            trend={resumen.tendenciaPorcentaje}
            hint="Ingresos acumulados"
            accent="primary"
          />
          <KpiCard
            label="Clientes"
            value={formatNumber(resumen.numeroClientes)}
            icon={<Users className="h-5 w-5" />}
            hint="Registrados en la plataforma"
            accent="violet"
          />
          <KpiCard
            label="Ticket Promedio"
            value={formatCurrency(resumen.ticketPromedio)}
            icon={<Receipt className="h-5 w-5" />}
            hint="Por venta"
            accent="accent"
          />
          <KpiCard
            label="Productos Vendidos"
            value={formatNumber(resumen.productosVendidos)}
            icon={<Package className="h-5 w-5" />}
            hint="Unidades en el último año"
            accent="emerald"
          />
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <VentasLineChart data={ventasMes} />
          </div>
          <div>
            <CategoriaPieChart data={porCategoria} />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <TopProductosBarChart data={topProductos} />
          </div>
          <div>
            <TendenciaAreaChart data={ventasMes} />
          </div>
        </section>

        <section>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Ventas recientes</CardTitle>
                  <p className="text-xs text-slate-500">Últimas transacciones registradas</p>
                </div>
                <Badge variant="outline">En vivo</Badge>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pl-2 font-medium">Cliente</th>
                    <th className="pb-3 font-medium">Fecha</th>
                    <th className="pb-3 font-medium">Productos</th>
                    <th className="pb-3 font-medium">Unidades</th>
                    <th className="pb-3 pr-2 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recientes.map((v) => (
                    <tr key={v.id} className="transition-colors hover:bg-slate-50">
                      <td className="py-3 pl-2 font-medium text-slate-900">{v.cliente}</td>
                      <td className="py-3 text-slate-600">
                        {format(v.fecha, "d 'de' MMM, yyyy · HH:mm", { locale: es })}
                      </td>
                      <td className="py-3 text-slate-600">{v.productos}</td>
                      <td className="py-3 text-slate-600">{v.unidades}</td>
                      <td className="py-3 pr-2 text-right font-semibold text-primary">
                        {formatCurrency(v.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </section>
      </main>
    </>
  );
}