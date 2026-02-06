import { Controller, Post, Body, UseGuards, Get, Query } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER)
@ApiBearerAuth()
export class PaymentController {
    constructor(private readonly paymentService: PaymentService) { }

    @Post()
    @ApiOperation({ summary: 'Process a payment for an appointment' })
    async createPayment(
        @CurrentUser() user: any,
        @Body() createPaymentDto: CreatePaymentDto
    ) {
        return this.paymentService.createPayment(createPaymentDto, user.userId);
    }

    @Get('history')
    @ApiOperation({ summary: 'Get payment history' })
    async getPaymentHistory(
        @CurrentUser() user: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.paymentService.getPaymentHistory(user.userId, startDate, endDate);
    }
}
