import { Module } from '@nestjs/common';
import { BlockedSlotService } from './blocked-slot.service';
import { BlockedSlotController } from './blocked-slot.controller';

@Module({
    controllers: [BlockedSlotController],
    providers: [BlockedSlotService],
})
export class BlockedSlotModule { }
