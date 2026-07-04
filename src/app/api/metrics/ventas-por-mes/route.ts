import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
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
    const data = Array.from(buckets.entries()).map(([mes, total]) => ({
      mes,
      total: Math.round(total * 100) / 100,
    }));
    return NextResponse.json(data);
  } catch (error) {
    console.error('[metrics/ventas-por-mes]', error);
    return NextResponse.json({ error: 'Error al obtener ventas por mes' }, { status: 500 });
  }
}