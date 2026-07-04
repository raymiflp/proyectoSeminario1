import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ventas = await prisma.venta.findMany({
      take: 20,
      orderBy: { fecha: 'desc' },
      include: {
        cliente: { select: { nombre: true, email: true, ciudad: true } },
        detalles: {
          select: {
            cantidad: true,
            subtotal: true,
            producto: { select: { nombre: true } },
          },
        },
      },
    });
    const data = ventas.map((v) => ({
      id: v.id,
      cliente: v.cliente.nombre,
      email: v.cliente.email,
      ciudad: v.cliente.ciudad,
      fecha: v.fecha.toISOString(),
      total: Math.round(v.total * 100) / 100,
      unidades: v.detalles.reduce((acc, d) => acc + d.cantidad, 0),
      productos: v.detalles.map((d) => ({
        nombre: d.producto.nombre,
        cantidad: d.cantidad,
        subtotal: Math.round(d.subtotal * 100) / 100,
      })),
    }));
    return NextResponse.json(data);
  } catch (error) {
    console.error('[metrics/recientes]', error);
    return NextResponse.json({ error: 'Error al obtener ventas recientes' }, { status: 500 });
  }
}