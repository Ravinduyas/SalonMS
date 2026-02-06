import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlockedSlotDto } from './dto/create-blocked-slot.dto';

@Injectable()
export class BlockedSlotService {
    constructor(private prisma: PrismaService) { }

    async getBlockedSlots(ownerId: string, startDate?: string, endDate?: string) {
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

        return this.prisma.blockedSlot.findMany({
            where,
            orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
        });
    }

    async createBlockedSlot(ownerId: string, createBlockedSlotDto: CreateBlockedSlotDto) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        return this.prisma.blockedSlot.create({
            data: {
                salonId: salon.id,
                date: new Date(createBlockedSlotDto.date),
                startTime: createBlockedSlotDto.startTime,
                endTime: createBlockedSlotDto.endTime,
                reason: createBlockedSlotDto.reason,
            },
        });
    }

    async deleteBlockedSlot(slotId: string, ownerId: string) {
        const blockedSlot = await this.prisma.blockedSlot.findUnique({
            where: { id: slotId },
            include: { salon: true },
        });

        if (!blockedSlot) {
            throw new NotFoundException('Blocked slot not found');
        }

        if (blockedSlot.salon.ownerId !== ownerId) {
            throw new ForbiddenException('You do not have permission to delete this blocked slot');
        }

        return this.prisma.blockedSlot.delete({
            where: { id: slotId },
        });
    }
}
