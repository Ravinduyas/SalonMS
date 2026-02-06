import { IsNotEmpty, IsNumber, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    appointmentId: string;

    @ApiProperty()
    @IsNumber()
    @Min(0)
    serviceFee: number;

    @ApiProperty()
    @IsNumber()
    @Min(0)
    discount: number;

    @ApiProperty()
    @IsNumber()
    @Min(0)
    amountPaid: number;
}
