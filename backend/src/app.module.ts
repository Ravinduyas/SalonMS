import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { SalonModule } from './salon/salon.module';
import { ServiceModule } from './service/service.module';
import { AppointmentModule } from './appointment/appointment.module';
import { BlockedSlotModule } from './blocked-slot/blocked-slot.module';
import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    SalonModule,
    ServiceModule,
    AppointmentModule,
    BlockedSlotModule,
    PaymentModule,
  ],
})
export class AppModule { }
