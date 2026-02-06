import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { SalonService } from './salon.service';
import { UpdateSalonDto } from './dto/update-salon.dto';
import { UpdateWorkingHoursDto } from './dto/update-working-hours.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Salon')
@Controller('salon')
export class SalonController {
    constructor(private salonService: SalonService) { }

    @Get()
    @ApiOperation({ summary: 'Get salon details (public)' })
    async getSalon() {
        return this.salonService.getSalon();
    }

    @Put()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update salon details (owner only)' })
    async updateSalon(
        @CurrentUser() user: any,
        @Body() updateSalonDto: UpdateSalonDto,
    ) {
        return this.salonService.updateSalon(user.userId, updateSalonDto);
    }

    @Put('working-hours')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.OWNER)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update working hours (owner only)' })
    async updateWorkingHours(
        @CurrentUser() user: any,
        @Body() updateWorkingHoursDto: UpdateWorkingHoursDto,
    ) {
        return this.salonService.updateWorkingHours(user.userId, updateWorkingHoursDto);
    }
}
