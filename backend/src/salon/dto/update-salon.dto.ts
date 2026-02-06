import { IsString, IsOptional, IsObject } from 'class-validator';

export class UpdateSalonDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    location?: string;

    @IsString()
    @IsOptional()
    description?: string;
}
