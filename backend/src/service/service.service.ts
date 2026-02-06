import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServiceService {
    constructor(private prisma: PrismaService) { }

    async findAll() {
        return this.prisma.service.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' },
        });
    }

    async create(ownerId: string, createServiceDto: CreateServiceDto) {
        // Find the salon owned by this user
        const salon = await this.prisma.salon.findFirst({
            where: { ownerId },
        });

        if (!salon) {
            throw new NotFoundException('Salon not found for this owner');
        }

        return this.prisma.service.create({
            data: {
                ...createServiceDto,
                salonId: salon.id,
            },
        });
    }

    async update(serviceId: string, ownerId: string, updateServiceDto: UpdateServiceDto) {
        const service = await this.prisma.service.findUnique({
            where: { id: serviceId },
            include: { salon: true },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        if (service.salon.ownerId !== ownerId) {
            throw new ForbiddenException('You do not have permission to update this service');
        }

        return this.prisma.service.update({
            where: { id: serviceId },
            data: updateServiceDto,
        });
    }

    async delete(serviceId: string, ownerId: string) {
        const service = await this.prisma.service.findUnique({
            where: { id: serviceId },
            include: { salon: true },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        if (service.salon.ownerId !== ownerId) {
            throw new ForbiddenException('You do not have permission to delete this service');
        }

        // Soft delete
        return this.prisma.service.update({
            where: { id: serviceId },
            data: { isActive: false },
        });
    }
}
