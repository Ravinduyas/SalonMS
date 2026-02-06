import { Controller, Get, Post, Delete, Query, Body, Param, UseGuards } from '@nestjs/common';
import { BlockedSlotService } from './blocked-slot.service';
import { CreateBlockedSlotDto } from './dto/create-blocked-slot.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('Blocked Slots')
@Controller('blocked-slots')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER)
export class BlockedSlotController {
    constructor(private blockedSlotService: BlockedSlotService) { }

    @Get()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get blocked slots (owner only)' })
    @ApiQuery({ name: 'startDate', required: false })
    @ApiQuery({ name: 'endDate', required: false })
    async getBlockedSlots(
        @CurrentUser() user: any,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.blockedSlotService.getBlockedSlots(user.userId, startDate, endDate);
    }

    @Post()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a blocked slot (owner only)' })
    async createBlockedSlot(
        @CurrentUser() user: any,
        @Body() createBlockedSlotDto: CreateBlockedSlotDto,
    ) {
        return this.blockedSlotService.createBlockedSlot(user.userId, createBlockedSlotDto);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Delete a blocked slot (owner only)' })
    async deleteBlockedSlot(
        @Param('id') id: string,
        @CurrentUser() user: any,
    ) {
        return this.blockedSlotService.deleteBlockedSlot(id, user.userId);
    }
}
