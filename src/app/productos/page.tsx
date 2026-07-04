import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/db';
import { formatCurrency, formatNumber } from '@/lib/format';

export const dynamic = 'force-dynamic';

async function getProductos() {
  const productos = await prisma.producto.findMany({
    include: {
      detalles: { select: { cantidad: true, subtotal: true } },
    },
    orderBy: { nombre: 'asc' },
  });
  return productos.map((p) => {
    const cantidadVendida = p.detalles.reduce((acc, d) => acc + d.cantidad, 0);
    const ingresos = p.detalles.reduce((acc, d) => acc + d.subtotal, 0);
    return {
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria,
      precio: p.precio,
      stock: p.stock,
      cantidadVendida,
      ingresos,
    };
  });
}

const CATEGORIA_COLORS: Record<string, string> = {
  Electrónica: 'bg-primary-50 text-primary',
  Ropa: 'bg-accent-50 text-accent-700',
  Hogar: 'bg-emerald-50 text-emerald-700',
  Belleza: 'bg-pink-50 text-pink-700',
  Deportes: 'bg-violet-50 text-violet-700',
  Libros: 'bg-amber-50 text-amber-700',
};

export default async function ProductosPage() {
  const productos = await getProductos();
  const valorInventario = productos.reduce((acc, p) => acc + p.precio * p.stock, 0);
  const stockBajo = productos.filter((p) => p.stock < 20).length;
  const categorias = new Set(productos.map((p) => p.categoria)).size;

  return (
    <>
      <Header title="Productos" subtitle={`${productos.length} productos en ${categorias} categorías`} />
      <main className="space-y-6 p-6 md:p-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total productos</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{formatNumber(productos.length)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Categorías</p>
              <p className="mt-2 text-2xl font-bold text-primary">{categorias}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Stock bajo</p>
              <p className="mt-2 text-2xl font-bold text-amber-600">{stockBajo}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Valor inventario</p>
              <p className="mt-2 text-2xl font-bold text-accent">{formatCurrency(valorInventario)}</p>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Catálogo de productos</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-3 pl-2 font-medium">Producto</th>
                  <th className="pb-3 font-medium">Categoría</th>
                  <th className="pb-3 text-right font-medium">Precio</th>
                  <th className="pb-3 text-right font-medium">Stock</th>
                  <th className="pb-3 text-right font-medium">Vendidos</th>
                  <th className="pb-3 pr-2 text-right font-medium">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productos.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-slate-50">
                    <td className="py-3 pl-2 font-medium text-slate-900">{p.nombre}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          CATEGORIA_COLORS[p.categoria] ?? 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {p.categoria}
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-700">{formatCurrency(p.precio)}</td>
                    <td className="py-3 text-right">
                      <Badge variant={p.stock < 20 ? 'warning' : 'secondary'}>{p.stock}</Badge>
                    </td>
                    <td className="py-3 text-right text-slate-700">{formatNumber(p.cantidadVendida)}</td>
                    <td className="py-3 pr-2 text-right font-semibold text-primary">
                      {formatCurrency(p.ingresos)}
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