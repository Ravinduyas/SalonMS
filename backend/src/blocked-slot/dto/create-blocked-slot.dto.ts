import { IsString, IsDateString } from 'class-validator';

export class CreateBlockedSlotDto {
    @IsDateString()
    date: string; // Format: YYYY-MM-DD

    @IsString()
    startTime: string; // Format: HH:mm

    @IsString()
    endTime: string; // Format: HH:mm

    @IsString()
    reason: string;
}
