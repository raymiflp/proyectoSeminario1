import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ventas = await prisma.venta.findMany({
      select: {
        total: true,
        detalles: {
          select: {
            subtotal: true,
            producto: { select: { categoria: true } },
          },
        },
      },
    });
    const buckets = new Map<string, number>();
    for (const v of ventas) {
      for (const d of v.detalles) {
        const cat = d.producto.categoria;
        buckets.set(cat, (buckets.get(cat) ?? 0) + d.subtotal);
      }
    }
    const data = Array.from(buckets.entries())
      .map(([categoria, total]) => ({
        categoria,
        total: Math.round(total * 100) / 100,
      }))
      .sort((a, b) => b.total - a.total);
    return NextResponse.json(data);
  } catch (error) {
    console.error('[metrics/por-categoria]', error);
    return NextResponse.json({ error: 'Error al obtener distribución por categoría' }, { status: 500 });
  }
}