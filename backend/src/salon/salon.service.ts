import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSalonDto } from './dto/update-salon.dto';
import { UpdateWorkingHoursDto } from './dto/update-working-hours.dto';

@Injectable()
export class SalonService {
    constructor(private prisma: PrismaService) { }

    async getSalon() {
        // For this MVP, we assume there's only one salon
        const salon = await this.prisma.salon.findFirst({
            include: {
                services: {
                    where: { isActive: true },
                },
            },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        return salon;
    }

    async updateSalon(ownerId: string, updateSalonDto: UpdateSalonDto) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        return this.prisma.salon.update({
            where: { id: salon.id },
            data: updateSalonDto,
        });
    }

    async updateWorkingHours(ownerId: string, updateWorkingHoursDto: UpdateWorkingHoursDto) {
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found');
        }

        return this.prisma.salon.update({
            where: { id: salon.id },
            data: {
                workingHours: updateWorkingHoursDto.workingHours,
            },
        });
    }
}
