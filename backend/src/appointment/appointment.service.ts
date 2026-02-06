import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CreateManualAppointmentDto } from './dto/create-manual-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { AppointmentStatus } from '@prisma/client';

@Injectable()
export class AppointmentService {
    private readonly CANCELLATION_CUTOFF_HOURS = 24;

    constructor(private prisma: PrismaService) { }

    /**
     * Get available time slots for a service on a specific date
     */
    async getAvailableSlots(serviceId: string, dateStr: string) {
        const service = await this.prisma.service.findUnique({
            where: { id: serviceId },
            include: { salon: true },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        const requestedDate = new Date(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (requestedDate < today) {
            throw new BadRequestException('Cannot book appointments in the past');
        }

        const dayOfWeek = this.getDayOfWeek(requestedDate);
        const workingHours = service.salon.workingHours as any;
        const daySchedule = workingHours[dayOfWeek];

        if (!daySchedule || !daySchedule.isOpen) {
            return { availableSlots: [], message: 'Salon is closed on this day' };
        }

        // Generate all possible slots based on working hours and service duration
        const allSlots = this.generateTimeSlots(
            daySchedule.open,
            daySchedule.close,
            service.durationMinutes,
        );

        // Get existing appointments for this date
        const existingAppointments = await this.prisma.appointment.findMany({
            where: {
                salonId: service.salonId,
                date: requestedDate,
                status: {
                    in: [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED],
                },
            },
        });

        // Get blocked slots for this date
        const blockedSlots = await this.prisma.blockedSlot.findMany({
            where: {
                salonId: service.salonId,
                date: requestedDate,
            },
        });

        // Filter out unavailable slots
        const availableSlots = allSlots.filter((slot) => {
            const slotEndTime = this.addMinutesToTime(slot, service.durationMinutes);

            // Check if slot conflicts with existing appointments
            const hasAppointmentConflict = existingAppointments.some((appointment) => {
                return this.timesOverlap(slot, slotEndTime, appointment.startTime, appointment.endTime);
            });

            // Check if slot conflicts with blocked periods
            const hasBlockedConflict = blockedSlots.some((blocked) => {
                return this.timesOverlap(slot, slotEndTime, blocked.startTime, blocked.endTime);
            });

            // If it's today, filter out past time slots
            if (this.isSameDay(requestedDate, new Date())) {
                const now = new Date();
                const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                if (slot <= currentTime) {
                    return false;
                }
            }

            return !hasAppointmentConflict && !hasBlockedConflict;
        });

        return {
            availableSlots,
            serviceDuration: service.durationMinutes,
            workingHours: daySchedule,
        };
    }

    /**
     * Create an appointment for a client
     */
    async createAppointment(clientId: string | undefined, createAppointmentDto: CreateAppointmentDto) {
        const service = await this.prisma.service.findUnique({
            where: { id: createAppointmentDto.serviceId },
            include: { salon: true },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        const appointmentDate = new Date(createAppointmentDto.date);
        const endTime = this.addMinutesToTime(createAppointmentDto.startTime, service.durationMinutes);

        // Validate the slot is available
        await this.validateSlotAvailability(
            service.salonId,
            appointmentDate,
            createAppointmentDto.startTime,
            endTime,
        );

        // Validate against working hours
        this.validateWorkingHours(appointmentDate, createAppointmentDto.startTime, service.salon.workingHours as any);

        return this.prisma.appointment.create({
            data: {
                salonId: service.salonId,
                clientId: clientId || null,
                clientName: createAppointmentDto.clientName,
                clientPhone: createAppointmentDto.clientPhone,
                serviceId: service.id,
                date: appointmentDate,
                startTime: createAppointmentDto.startTime,
                endTime,
                notes: createAppointmentDto.notes,
                status: AppointmentStatus.PENDING,
            },
            include: {
                service: true,
                salon: true,
            },
        });
    }

    /**
     * Create an appointment manually (owner only)
     */
    async createManualAppointment(ownerId: string, createManualAppointmentDto: CreateManualAppointmentDto) {
        if (!createManualAppointmentDto.clientId && !createManualAppointmentDto.clientName) {
            throw new BadRequestException('Either an existing client or a client name must be provided');
        }

        const service = await this.prisma.service.findUnique({
            where: { id: createManualAppointmentDto.serviceId },
            include: { salon: true },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        if (service.salon.ownerId !== ownerId) {
            throw new ForbiddenException('You do not have permission to create appointments for this salon');
        }

        const appointmentDate = new Date(createManualAppointmentDto.date);
        const endTime = this.addMinutesToTime(createManualAppointmentDto.startTime, service.durationMinutes);

        // Validate the slot is available
        await this.validateSlotAvailability(
            service.salonId,
            appointmentDate,
            createManualAppointmentDto.startTime,
            endTime,
        );

        return this.prisma.appointment.create({
            data: {
                salonId: service.salonId,
                clientId: createManualAppointmentDto.clientId as any,
                clientName: createManualAppointmentDto.clientName,
                clientPhone: createManualAppointmentDto.clientPhone,
                serviceId: service.id,
                date: appointmentDate,
                startTime: createManualAppointmentDto.startTime,
                endTime,
                notes: createManualAppointmentDto.notes,
                status: AppointmentStatus.CONFIRMED,
            },
            include: {
                service: true,
                salon: true,
                client: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }

    /**
     * Get user's appointments
     */
    async getMyAppointments(clientId: string) {
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        const [upcoming, past] = await Promise.all([
            this.prisma.appointment.findMany({
                where: {
                    clientId,
                    date: { gte: now },
                },
                include: {
                    service: true,
                    salon: true,
                },
                orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
            }),
            this.prisma.appointment.findMany({
                where: {
                    clientId,
                    date: { lt: now },
                },
                include: {
                    service: true,
                    salon: true,
                },
                orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
            }),
        ]);

        return { upcoming, past };
    }

    /**
     * Get all appointments (owner only)
     */
    async getAllAppointments(ownerId: string, startDate?: string, endDate?: string, status?: AppointmentStatus) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        const where: any = { salonId: salon.id };

        if (startDate) {
            where.date = { ...where.date, gte: new Date(startDate) };
        }

        if (endDate) {
            where.date = { ...where.date, lte: new Date(endDate) };
        }

        if (status) {
            where.status = status;
        }

        return this.prisma.appointment.findMany({
            where,
            include: {
                service: true,
                client: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
        });
    }

    /**
     * Cancel an appointment
     */
    async cancelAppointment(appointmentId: string, userId: string, userRole: string) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: { salon: true },
        });

        if (!appointment) {
            throw new NotFoundException('Appointment not found');
        }

        // Check if user is authorized to cancel
        const isOwner = appointment.salon.ownerId === userId;
        const isClient = appointment.clientId === userId;

        if (!isOwner && !isClient) {
            throw new ForbiddenException('You do not have permission to cancel this appointment');
        }

        // Check cancellation policy for clients
        if (isClient && !isOwner) {
            const appointmentDateTime = new Date(appointment.date);
            const [hours, minutes] = appointment.startTime.split(':');
            appointmentDateTime.setHours(parseInt(hours), parseInt(minutes));

            const hoursUntilAppointment = (appointmentDateTime.getTime() - new Date().getTime()) / (1000 * 60 * 60);

            if (hoursUntilAppointment < this.CANCELLATION_CUTOFF_HOURS) {
                throw new BadRequestException(
                    `Appointments can only be cancelled at least ${this.CANCELLATION_CUTOFF_HOURS} hours in advance`,
                );
            }
        }

        return this.prisma.appointment.update({
            where: { id: appointmentId },
            data: { status: AppointmentStatus.CANCELLED },
            include: {
                service: true,
                salon: true,
            },
        });
    }

    /**
     * Update appointment status (owner only)
     */
    async updateAppointmentStatus(
        appointmentId: string,
        ownerId: string,
        updateStatusDto: UpdateAppointmentStatusDto,
    ) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: { salon: true },
        });

        if (!appointment) {
            throw new NotFoundException('Appointment not found');
        }

        if (appointment.salon.ownerId !== ownerId) {
            throw new ForbiddenException('You do not have permission to update this appointment');
        }

        return this.prisma.appointment.update({
            where: { id: appointmentId },
            data: { status: updateStatusDto.status },
            include: {
                service: true,
                client: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }

    // ========== UTILITY METHODS ==========

    private generateTimeSlots(openTime: string, closeTime: string, durationMinutes: number): string[] {
        const slots: string[] = [];
        let currentTime = openTime;

        while (this.compareTime(currentTime, closeTime) < 0) {
            const slotEndTime = this.addMinutesToTime(currentTime, durationMinutes);

            // Only add slot if it ends before or at closing time
            if (this.compareTime(slotEndTime, closeTime) <= 0) {
                slots.push(currentTime);
            }

            // Move to next slot (using service duration as increment)
            currentTime = this.addMinutesToTime(currentTime, 15); // 15-minute increments
        }

        return slots;
    }

    private addMinutesToTime(time: string, minutes: number): string {
        const [hours, mins] = time.split(':').map(Number);
        const totalMinutes = hours * 60 + mins + minutes;
        const newHours = Math.floor(totalMinutes / 60);
        const newMins = totalMinutes % 60;
        return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
    }

    private compareTime(time1: string, time2: string): number {
        const [h1, m1] = time1.split(':').map(Number);
        const [h2, m2] = time2.split(':').map(Number);
        const total1 = h1 * 60 + m1;
        const total2 = h2 * 60 + m2;
        return total1 - total2;
    }

    private timesOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
        return this.compareTime(start1, end2) < 0 && this.compareTime(start2, end1) < 0;
    }

    private getDayOfWeek(date: Date): string {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        return days[date.getDay()];
    }

    private isSameDay(date1: Date, date2: Date): boolean {
        return (
            date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate()
        );
    }

    private async validateSlotAvailability(
        salonId: string,
        date: Date,
        startTime: string,
        endTime: string,
    ): Promise<void> {
        const conflictingAppointment = await this.prisma.appointment.findFirst({
            where: {
                salonId,
                date,
                status: {
                    in: [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED],
                },
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { gte: startTime } },
                            { endTime: { lte: endTime } },
                        ],
                    },
                ],
            },
        });

        if (conflictingAppointment) {
            throw new BadRequestException('This time slot is already booked');
        }

        const conflictingBlock = await this.prisma.blockedSlot.findFirst({
            where: {
                salonId,
                date,
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { gte: startTime } },
                            { endTime: { lte: endTime } },
                        ],
                    },
                ],
            },
        });

        if (conflictingBlock) {
            throw new BadRequestException('This time slot is blocked');
        }
    }

    private validateWorkingHours(date: Date, startTime: string, workingHours: any): void {
        const dayOfWeek = this.getDayOfWeek(date);
        const daySchedule = workingHours[dayOfWeek];

        if (!daySchedule || !daySchedule.isOpen) {
            throw new BadRequestException('Salon is closed on this day');
        }

        if (this.compareTime(startTime, daySchedule.open) < 0 || this.compareTime(startTime, daySchedule.close) >= 0) {
            throw new BadRequestException('Selected time is outside working hours');
        }
    }

    /**
     * Get dashboard statistics for the owner
     */
    async getDashboardStats(ownerId: string) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const week = new Date();
        const dayDiff = week.getDay() === 0 ? 6 : week.getDay() - 1;
        week.setDate(week.getDate() - dayDiff);
        week.setHours(0, 0, 0, 0);

        const month = new Date();
        month.setDate(1);
        month.setHours(0, 0, 0, 0);

        const [todayAppts, weekAppts, monthAppts, todayPayments, weekPayments, monthPayments, allPayments] = await Promise.all([
            this.prisma.appointment.findMany({
                where: { salonId: salon.id, date: { gte: today }, status: { not: AppointmentStatus.CANCELLED } },
            }),
            this.prisma.appointment.findMany({
                where: { salonId: salon.id, date: { gte: week }, status: { not: AppointmentStatus.CANCELLED } },
            }),
            this.prisma.appointment.findMany({
                where: { salonId: salon.id, date: { gte: month }, status: { not: AppointmentStatus.CANCELLED } },
            }),
            this.prisma.payment.findMany({
                where: { appointment: { salonId: salon.id }, createdAt: { gte: today } }
            }),
            this.prisma.payment.findMany({
                where: { appointment: { salonId: salon.id }, createdAt: { gte: week } }
            }),
            this.prisma.payment.findMany({
                where: { appointment: { salonId: salon.id }, createdAt: { gte: month } }
            }),
            this.prisma.payment.findMany({
                where: { appointment: { salonId: salon.id } }
            })
        ]);

        const calculateIncome = (payments: any[]) =>
            payments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);

        return {
            today: {
                count: todayAppts.length,
                income: calculateIncome(todayPayments)
            },
            week: {
                count: weekAppts.length,
                income: calculateIncome(weekPayments)
            },
            month: {
                count: monthAppts.length,
                income: calculateIncome(monthPayments)
            },
            totalIncome: calculateIncome(allPayments),
            totalClients: (await this.prisma.appointment.findMany({
                where: { salonId: salon.id },
                distinct: ['clientName', 'clientId', 'clientPhone'],
                select: { id: true }
            })).length
        };
    }

    /**
     * Get payment history (using new Payment model)
     */
    async getPaymentHistory(ownerId: string) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        const payments = await this.prisma.payment.findMany({
            where: {
                appointment: {
                    salonId: salon.id,
                },
            },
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
            orderBy: { createdAt: 'desc' }
        });

        // Map it back to the format expected by the frontend if possible, 
        // OR update the frontend to use the new format.
        // Let's keep it clean and return the payment objects.
        return payments;
    }
}
