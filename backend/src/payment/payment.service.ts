import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { AppointmentStatus } from '@prisma/client';

@Injectable()
export class PaymentService {
    constructor(private prisma: PrismaService) { }

    async createPayment(dto: CreatePaymentDto, ownerId: string) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: dto.appointmentId },
            include: {
                payment: true,
                salon: true,
            },
        });

        if (!appointment) {
            throw new NotFoundException('Appointment not found');
        }

        if (appointment.salon.ownerId !== ownerId) {
            throw new ForbiddenException('You do not have permission to process payment for this salon');
        }

        if (appointment.payment) {
            throw new BadRequestException('Payment already exists for this appointment');
        }

        const balance = dto.serviceFee - dto.discount - dto.amountPaid;

        return this.prisma.$transaction(async (tx) => {
            const payment = await tx.payment.create({
                data: {
                    appointmentId: dto.appointmentId,
                    serviceFee: dto.serviceFee,
                    discount: dto.discount,
                    amountPaid: dto.amountPaid,
                    balance: balance,
                },
            });

            await tx.appointment.update({
                where: { id: dto.appointmentId },
                data: { status: AppointmentStatus.COMPLETED },
            });

            return payment;
        });
    }

    async getPaymentHistory(ownerId: string, startDate?: string, endDate?: string) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        const where: any = {
            appointment: {
                salonId: salon.id
            }
        };

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = new Date(startDate);
            if (endDate) where.createdAt.lte = new Date(endDate);
        }

        return this.prisma.payment.findMany({
            where,
            include: {
                appointment: {
                    include: {
                        service: true,
                        client: {
                            select: { name: true, email: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
