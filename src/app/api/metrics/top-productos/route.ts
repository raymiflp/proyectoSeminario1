import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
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
    const data = grouped.map((g) => ({
      nombre: map.get(g.productoId)?.nombre ?? 'Desconocido',
      categoria: map.get(g.productoId)?.categoria ?? 'Sin categoría',
      cantidad: g._sum.cantidad ?? 0,
      ingresos: Math.round((g._sum.subtotal ?? 0) * 100) / 100,
    }));
    return NextResponse.json(data);
  } catch (error) {
    console.error('[metrics/top-productos]', error);
    return NextResponse.json({ error: 'Error al obtener top productos' }, { status: 500 });
  }
}