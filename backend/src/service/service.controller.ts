import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ServiceService } from './service.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Services')
@Controller('services')
export class ServiceController {
    constructor(private serviceService: ServiceService) { }

    @Get()
    @ApiOperation({ summary: 'Get all active services (public)' })
    async findAll() {
        return this.serviceService.findAll();
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a new service (owner only)' })
    async create(
        @CurrentUser() user: any,
        @Body() createServiceDto: CreateServiceDto,
    ) {
        return this.serviceService.create(user.userId, createServiceDto);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update a service (owner only)' })
    async update(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body() updateServiceDto: UpdateServiceDto,
    ) {
        return this.serviceService.update(id, user.userId, updateServiceDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Soft delete a service (owner only)' })
    async delete(
        @Param('id') id: string,
        @CurrentUser() user: any,
    ) {
        return this.serviceService.delete(id, user.userId);
    }
}
