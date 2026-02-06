import { Controller, Get, Post, Patch, Query, Body, Param, UseGuards } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CreateManualAppointmentDto } from './dto/create-manual-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { GetAvailableSlotsDto } from './dto/get-available-slots.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, AppointmentStatus } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentController {
    constructor(private appointmentService: AppointmentService) { }

    @Get('available-slots')
    @ApiOperation({ summary: 'Get available time slots for a service on a specific date (public)' })
    @ApiQuery({ name: 'serviceId', required: true })
    @ApiQuery({ name: 'date', required: true, example: '2024-01-15' })
    async getAvailableSlots(@Query() query: GetAvailableSlotsDto) {
        return this.appointmentService.getAvailableSlots(query.serviceId, query.date);
    }

    @Post()
    @ApiOperation({ summary: 'Book an appointment (public or authenticated)' })
    async createAppointment(
        @Body() createAppointmentDto: CreateAppointmentDto,
        @CurrentUser() user?: any,
    ) {
        return this.appointmentService.createAppointment(user?.userId, createAppointmentDto);
    }

    @Post('manual')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create an appointment manually (owner only)' })
    async createManualAppointment(
        @CurrentUser() user: any,
        @Body() createManualAppointmentDto: CreateManualAppointmentDto,
    ) {
        return this.appointmentService.createManualAppointment(user.userId, createManualAppointmentDto);
    }

    @Get('my')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get my appointments (client)' })
    async getMyAppointments(@CurrentUser() user: any) {
        return this.appointmentService.getMyAppointments(user.userId);
    }

    @Get('all')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all appointments (owner only)' })
    @ApiQuery({ name: 'startDate', required: false })
    @ApiQuery({ name: 'endDate', required: false })
    @ApiQuery({ name: 'status', required: false, enum: AppointmentStatus })
    async getAllAppointments(
        @CurrentUser() user: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
        @Query('status') status?: AppointmentStatus,
    ) {
        return this.appointmentService.getAllAppointments(user.userId, startDate, endDate, status);
    }

    @Patch(':id/cancel')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Cancel an appointment' })
    async cancelAppointment(
        @Param('id') id: string,
        @CurrentUser() user: any,
    ) {
        return this.appointmentService.cancelAppointment(id, user.userId, user.role);
    }

    @Get('stats')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get dashboard statistics (owner only)' })
    async getDashboardStats(@CurrentUser() user: any) {
        return this.appointmentService.getDashboardStats(user.userId);
    }

    @Get('payments')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get payment history (owner only)' })
    async getPaymentHistory(@CurrentUser() user: any) {
        return this.appointmentService.getPaymentHistory(user.userId);
    }

    @Patch(':id/status')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update appointment status (owner only)' })
    async updateAppointmentStatus(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body() updateStatusDto: UpdateAppointmentStatusDto,
    ) {
        return this.appointmentService.updateAppointmentStatus(id, user.userId, updateStatusDto);
    }
}
