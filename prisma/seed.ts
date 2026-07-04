import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { fakerES as faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const CIUDADES_DOMINICANAS = [
  'Santo Domingo',
  'Santiago',
  'La Romana',
  'San Pedro de Macorís',
  'Puerto Plata',
  'Santo Domingo Este',
  'Santo Domingo Norte',
  'La Vega',
  'San Cristóbal',
  'Higüey',
];

const CATEGORIAS: Record<string, string[]> = {
  Electrónica: [
    'Laptop HP Pavilion',
    'iPhone 15 Pro',
    'Samsung Galaxy S24',
    'Auriculares Bluetooth',
    'Smart TV 55"',
    'Tablet Samsung',
    'Cargador Inalámbrico',
    'Cámara Digital Canon',
    'Mouse Logitech',
    'Teclado Mecánico RGB',
  ],
  Ropa: [
    'Camisa Polo Ralph Lauren',
    'Jeans Levi\'s 501',
    'Vestido Casual Mujer',
    'Chaqueta de Cuero',
    'Zapatillas Nike Air Max',
    'Camiseta Algodón Premium',
    'Falda Elegante',
    'Short Deportivo',
  ],
  Hogar: [
    'Aspiradora Robot',
    'Set de Sartenes T-fal',
    'Cafetera Oster',
    'Juego de Toallas',
    'Lámpara LED Inteligente',
    'Cojines Decorativos',
    'Espejo de Pared',
    'Organizador Multifuncional',
  ],
  Belleza: [
    'Set de Maquillaje Profesional',
    'Perfume Chanel',
    'Crema Facial Hidratante',
    'Secador de Cabello',
    'Kit de Uñas',
    'Plancha para Cabello',
  ],
  Deportes: [
    'Bicicleta de Montaña',
    'Pesas Ajustables 20kg',
    'Colchoneta Yoga',
    'Balón de Fútbol Adidas',
    'Raqueta de Tenis',
    'Cinta de Correr',
    'Set de Mancuernas',
  ],
  Libros: [
    'Cien Años de Soledad',
    'El Alquimista',
    'Clean Code',
    'Sapiens',
    'Padre Rico Padre Pobre',
    'La Casa de los Espíritus',
    'Rayuela',
    'El Poder de los Hábitos',
  ],
};

function randomDateWithinLast12Months(): Date {
  const now = new Date();
  const monthsAgo = faker.number.int({ min: 0, max: 11 });
  const daysInMonth = faker.number.int({ min: 0, max: 28 });
  const date = new Date(now);
  date.setMonth(date.getMonth() - monthsAgo);
  date.setDate(date.getDate() - daysInMonth);
  date.setHours(faker.number.int({ min: 8, max: 21 }), faker.number.int({ min: 0, max: 59 }));
  return date;
}

function weightedRecentDate(): Date {
  const baseDate = randomDateWithinLast12Months();
  const now = new Date();
  const monthsDiff = (now.getFullYear() - baseDate.getFullYear()) * 12 + (now.getMonth() - baseDate.getMonth());
  if (faker.number.float({ min: 0, max: 1 }) < 0.6 && monthsDiff > 2) {
    const shift = faker.number.int({ min: 30, max: 90 });
    const shifted = new Date(baseDate);
    shifted.setDate(shifted.getDate() + shift);
    if (shifted <= now) return shifted;
  }
  return baseDate;
}

async function main() {
  console.log('🌱 Starting seed...');

  console.log('🗑️  Cleaning existing data...');
  await prisma.detalleVenta.deleteMany();
  await prisma.venta.deleteMany();
  await prisma.producto.deleteMany();
  await prisma.cliente.deleteMany();

  console.log('👥 Creating 80 clientes...');
  const clientesData = Array.from({ length: 80 }).map(() => ({
    nombre: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    telefono: faker.phone.number({ style: 'international' }),
    ciudad: faker.helpers.arrayElement(CIUDADES_DOMINICANAS),
  }));
  const clientes = await Promise.all(
    clientesData.map((data) => prisma.cliente.create({ data }))
  );
  console.log(`   ✅ ${clientes.length} clientes created`);

  console.log('📦 Creating 40 productos...');
  const productosData: { nombre: string; categoria: string; precio: number; stock: number }[] = [];
  for (const [categoria, nombres] of Object.entries(CATEGORIAS)) {
    for (const nombre of nombres) {
      productosData.push({
        nombre,
        categoria,
        precio: faker.number.float({ min: 200, max: 35000, fractionDigits: 2 }),
        stock: faker.number.int({ min: 5, max: 200 }),
      });
    }
  }
  while (productosData.length < 40) {
    productosData.push({
      nombre: faker.commerce.productName(),
      categoria: faker.helpers.arrayElement(Object.keys(CATEGORIAS)),
      precio: faker.number.float({ min: 200, max: 15000, fractionDigits: 2 }),
      stock: faker.number.int({ min: 5, max: 200 }),
    });
  }
  const productos = await Promise.all(
    productosData.map((data) => prisma.producto.create({ data }))
  );
  console.log(`   ✅ ${productos.length} productos created`);

  console.log('💰 Creating 600 ventas...');
  const ventasToCreate = Array.from({ length: 600 });
  let ventasCount = 0;
  for (const _ of ventasToCreate) {
    const cliente = faker.helpers.arrayElement(clientes);
    const fecha = weightedRecentDate();
    const numDetalles = faker.number.int({ min: 1, max: 4 });
    const detalles = Array.from({ length: numDetalles }).map(() => {
      const producto = faker.helpers.arrayElement(productos);
      const cantidad = faker.number.int({ min: 1, max: 5 });
      const subtotal = +(producto.precio * cantidad).toFixed(2);
      return {
        productoId: producto.id,
        cantidad,
        subtotal,
      };
    });
    const total = +detalles.reduce((acc, d) => acc + d.subtotal, 0).toFixed(2);
    await prisma.venta.create({
      data: {
        clienteId: cliente.id,
        total,
        fecha,
        detalles: {
          create: detalles,
        },
      },
    });
    ventasCount++;
    if (ventasCount % 100 === 0) {
      console.log(`   ... ${ventasCount} ventas created`);
    }
  }
  console.log(`   ✅ ${ventasCount} ventas created`);

  console.log('✨ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });