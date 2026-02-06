import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateManualAppointmentDto {
    @IsString()
    @IsOptional()
    clientId?: string;

    @IsString()
    @IsOptional()
    clientName?: string;

    @IsString()
    @IsOptional()
    clientPhone?: string;

    @IsString()
    serviceId: string;

    @IsDateString()
    date: string; // Format: YYYY-MM-DD

    @IsString()
    startTime: string; // Format: HH:mm

    @IsString()
    @IsOptional()
    notes?: string;
}
