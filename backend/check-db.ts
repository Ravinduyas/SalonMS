
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function check() {
    const appts = await prisma.appointment.count();
    const payments = await prisma.payment.count();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const income = await prisma.payment.aggregate({
        _sum: { amountPaid: true },
    });
    console.log(`Appointments: ${appts}`);
    console.log(`Payments: ${payments}`);
    console.log(`Total Income: ${income._sum.amountPaid}`);
    process.exit(0);
}
check();
