import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/db';
import { formatCurrency, formatNumber } from '@/lib/format';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

async function getVentas(page = 0, pageSize = 25) {
  const [ventas, total, sumTotal] = await Promise.all([
    prisma.venta.findMany({
      skip: page * pageSize,
      take: pageSize,
      orderBy: { fecha: 'desc' },
      include: {
        cliente: { select: { nombre: true, ciudad: true } },
        detalles: {
          select: {
            cantidad: true,
            subtotal: true,
            producto: { select: { nombre: true, categoria: true } },
          },
        },
      },
    }),
    prisma.venta.count(),
    prisma.venta.aggregate({ _sum: { total: true } }),
  ]);
  return {
    ventas: ventas.map((v) => ({
      id: v.id,
      cliente: v.cliente.nombre,
      ciudad: v.cliente.ciudad,
      fecha: v.fecha,
      total: v.total,
      unidades: v.detalles.reduce((acc, d) => acc + d.cantidad, 0),
      productos: v.detalles.map((d) => d.producto.nombre),
    })),
    total,
    totalIngresos: sumTotal._sum.total ?? 0,
  };
}

export default async function VentasPage() {
  const { ventas, total, totalIngresos } = await getVentas();
  const ticketPromedio = total > 0 ? totalIngresos / total : 0;

  return (
    <>
      <Header title="Ventas" subtitle={`${formatNumber(total)} ventas registradas`} />
      <main className="space-y-6 p-6 md:p-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Ventas totales</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{formatNumber(total)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Ingresos</p>
              <p className="mt-2 text-2xl font-bold text-primary">{formatCurrency(totalIngresos)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Ticket promedio</p>
              <p className="mt-2 text-2xl font-bold text-accent">{formatCurrency(ticketPromedio)}</p>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Últimas 25 ventas</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-3 pl-2 font-medium">#</th>
                  <th className="pb-3 font-medium">Cliente</th>
                  <th className="pb-3 font-medium">Fecha</th>
                  <th className="pb-3 font-medium">Productos</th>
                  <th className="pb-3 font-medium text-center">Unidades</th>
                  <th className="pb-3 pr-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ventas.map((v) => (
                  <tr key={v.id} className="transition-colors hover:bg-slate-50">
                    <td className="py-3 pl-2 text-slate-500">#{v.id}</td>
                    <td className="py-3">
                      <div className="font-medium text-slate-900">{v.cliente}</div>
                      <div className="text-xs text-slate-500">{v.ciudad}</div>
                    </td>
                    <td className="py-3 text-slate-600">
                      {format(v.fecha, "d MMM, HH:mm", { locale: es })}
                    </td>
                    <td className="py-3">
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {v.productos.slice(0, 2).map((p, i) => (
                          <Badge key={i} variant="outline" className="font-normal">
                            {p.length > 24 ? `${p.slice(0, 24)}…` : p}
                          </Badge>
                        ))}
                        {v.productos.length > 2 ? (
                          <Badge variant="secondary">+{v.productos.length - 2}</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3 text-center text-slate-700">{v.unidades}</td>
                    <td className="py-3 pr-2 text-right font-semibold text-primary">
                      {formatCurrency(v.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </main>
    </>
  );
}