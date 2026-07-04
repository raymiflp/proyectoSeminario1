import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [aggVentas, numClientes, aggDetalles, aggProductos] = await Promise.all([
      prisma.venta.aggregate({ _sum: { total: true }, _count: { _all: true } }),
      prisma.cliente.count(),
      prisma.detalleVenta.aggregate({ _sum: { cantidad: true, subtotal: true } }),
      prisma.producto.count(),
    ]);

    const totalVentas = aggVentas._sum.total ?? 0;
    const numeroVentas = aggVentas._count._all;
    const productosVendidos = aggDetalles._sum.cantidad ?? 0;
    const ticketPromedio = numeroVentas > 0 ? totalVentas / numeroVentas : 0;

    return NextResponse.json({
      totalVentas: Math.round(totalVentas * 100) / 100,
      numeroVentas,
      numeroClientes: numClientes,
      ticketPromedio: Math.round(ticketPromedio * 100) / 100,
      productosVendidos,
      totalProductos: aggProductos,
      ingresosTotales: Math.round((aggDetalles._sum.subtotal ?? 0) * 100) / 100,
    });
  } catch (error) {
    console.error('[metrics/summary]', error);
    return NextResponse.json({ error: 'Error al obtener el resumen' }, { status: 500 });
  }
}