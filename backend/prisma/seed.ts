import { PrismaClient, UserRole, AppointmentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export async function main() {
  console.log('Seeding database...');

  // Hash password for demo users
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // Create owner user
  const owner = await prisma.user.upsert({
    where: { email: 'owner@salon.com' },
    update: {},
    create: {
      email: 'owner@salon.com',
      password: hashedPassword,
      name: 'Salon Owner',
      role: UserRole.OWNER,
    },
  });

  console.log('Created owner:', owner.email);

  // Create client users
  const client1 = await prisma.user.upsert({
    where: { email: 'client@demo.com' },
    update: {},
    create: {
      email: 'client@demo.com',
      password: hashedPassword,
      name: 'Demo Client',
      role: UserRole.CLIENT,
    },
  });

  const client2 = await prisma.user.upsert({
    where: { email: 'jane.smith@example.com' },
    update: {},
    create: {
      email: 'jane.smith@example.com',
      password: hashedPassword,
      name: 'Jane Smith',
      role: UserRole.CLIENT,
    },
  });

  console.log('Created clients:', client1.email, client2.email);

  // Create salon
  const salon = await prisma.salon.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Elegance Hair & Beauty Salon',
      location: '123 Main Street, Downtown',
      description: 'Premium salon offering exceptional hair and beauty services',
      ownerId: owner.id,
      workingHours: {
        monday: { open: '09:00', close: '18:00', isOpen: true },
        tuesday: { open: '09:00', close: '18:00', isOpen: true },
        wednesday: { open: '09:00', close: '18:00', isOpen: true },
        thursday: { open: '09:00', close: '19:00', isOpen: true },
        friday: { open: '09:00', close: '19:00', isOpen: true },
        saturday: { open: '10:00', close: '17:00', isOpen: true },
        sunday: { open: '00:00', close: '00:00', isOpen: false },
      },
    },
  });

  console.log('Created salon:', salon.name);

  // Create services
  const services = await Promise.all([
    prisma.service.create({
      data: {
        salonId: salon.id,
        name: 'Classic Haircut',
        description: 'Professional haircut with styling',
        durationMinutes: 45,
        price: 35.0,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        salonId: salon.id,
        name: 'Hair Coloring',
        description: 'Full hair coloring service',
        durationMinutes: 120,
        price: 95.0,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        salonId: salon.id,
        name: 'Hair Styling',
        description: 'Special occasion styling',
        durationMinutes: 60,
        price: 50.0,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        salonId: salon.id,
        name: 'Deep Conditioning Treatment',
        description: 'Intensive hair treatment and care',
        durationMinutes: 30,
        price: 25.0,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        salonId: salon.id,
        name: 'Manicure & Pedicure',
        description: 'Complete nail care service',
        durationMinutes: 90,
        price: 65.0,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        salonId: salon.id,
        name: 'Facial Treatment',
        description: 'Relaxing facial with premium products',
        durationMinutes: 75,
        price: 80.0,
        isActive: true,
      },
    }),
  ]);

  console.log(`Created ${services.length} services`);

  // Create sample appointment (upcoming)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  await prisma.appointment.create({
    data: {
      salonId: salon.id,
      clientId: client1.id,
      serviceId: services[0].id,
      date: tomorrow,
      startTime: '14:00',
      endTime: '14:45',
      status: AppointmentStatus.CONFIRMED,
      notes: 'Regular trim please',
    },
  });

  // Create past appointment
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  const pastAppointment = await prisma.appointment.create({
    data: {
      salonId: salon.id,
      clientId: client2.id,
      serviceId: services[1].id,
      date: yesterday,
      startTime: '10:00',
      endTime: '12:00',
      status: AppointmentStatus.COMPLETED,
    },
  });

  await prisma.payment.create({
    data: {
      appointmentId: pastAppointment.id,
      serviceFee: services[1].price,
      discount: 5.0,
      amountPaid: services[1].price - 5.0,
      balance: 0,
      createdAt: yesterday
    }
  });

  console.log('Created sample appointments');

  // Create blocked slot (lunch break for next week)
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(0, 0, 0, 0);

  await prisma.blockedSlot.create({
    data: {
      salonId: salon.id,
      date: nextWeek,
      startTime: '12:00',
      endTime: '13:00',
      reason: 'Lunch break',
    },
  });

  console.log('Created blocked slot');

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
