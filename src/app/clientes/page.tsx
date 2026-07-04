import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/db';
import { formatCurrency, formatNumber } from '@/lib/format';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

async function getClientes() {
  const clientes = await prisma.cliente.findMany({
    include: {
      ventas: { select: { total: true } },
    },
    orderBy: { nombre: 'asc' },
  });
  return clientes.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    email: c.email,
    telefono: c.telefono ?? '—',
    ciudad: c.ciudad,
    createdAt: c.createdAt,
    numeroVentas: c.ventas.length,
    totalGastado: c.ventas.reduce((acc, v) => acc + v.total, 0),
  }));
}

export default async function ClientesPage() {
  const clientes = await getClientes();
  const totalGastadoGeneral = clientes.reduce((acc, c) => acc + c.totalGastado, 0);
  const clientesActivos = clientes.filter((c) => c.numeroVentas > 0).length;

  return (
    <>
      <Header title="Clientes" subtitle={`${clientes.length} clientes registrados`} />
      <main className="space-y-6 p-6 md:p-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total clientes</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{formatNumber(clientes.length)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Clientes activos</p>
              <p className="mt-2 text-2xl font-bold text-emerald-700">{formatNumber(clientesActivos)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Ingresos totales</p>
              <p className="mt-2 text-2xl font-bold text-primary">{formatCurrency(totalGastadoGeneral)}</p>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Listado de clientes</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-3 pl-2 font-medium">Nombre</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Ciudad</th>
                  <th className="pb-3 font-medium">Registro</th>
                  <th className="pb-3 font-medium text-center">Ventas</th>
                  <th className="pb-3 pr-2 text-right font-medium">Total gastado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientes.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-slate-50">
                    <td className="py-3 pl-2 font-medium text-slate-900">{c.nombre}</td>
                    <td className="py-3 text-slate-600">{c.email}</td>
                    <td className="py-3">
                      <Badge variant="secondary">{c.ciudad}</Badge>
                    </td>
                    <td className="py-3 text-slate-600">
                      {format(c.createdAt, "d MMM yyyy", { locale: es })}
                    </td>
                    <td className="py-3 text-center">
                      <Badge variant={c.numeroVentas > 0 ? 'success' : 'outline'}>
                        {c.numeroVentas}
                      </Badge>
                    </td>
                    <td className="py-3 pr-2 text-right font-semibold text-primary">
                      {formatCurrency(c.totalGastado)}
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