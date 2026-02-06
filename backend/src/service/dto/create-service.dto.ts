import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateServiceDto {
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(1)
    durationMinutes: number;

    @IsNumber()
    @Min(0)
    price: number;
}
