
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsersModule } from './users/user.module.js';
import { AuthModule } from './auth/auth.module.js';
import { FacilitiesModule } from './facilities/facilities.module.js';
import { FloorsModule } from './floors/floors.module.js';
import { ZonesModule } from './zones/zones.module.js';
import { ParkingSlotsModule } from './parking-slots/parking-slots.module.js';
import { OperatorFacilitiesModule } from './operator-facilities/operator-facilities.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { ParkingSessionsModule } from './parking-sessions/parking-sessions.module.js';
import { PricingModule } from './pricing/pricing.module.js';

@Module({
  imports: [
    
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        type: 'postgres',

        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),

        autoLoadEntities: true,

        synchronize: false,
      }),
    }),

    UsersModule,

    AuthModule,

    FacilitiesModule,

    FloorsModule,

    ZonesModule,

    ParkingSlotsModule,

    OperatorFacilitiesModule,

    CustomersModule,

    VehiclesModule,

    ReservationsModule,

    ParkingSessionsModule,

    PricingModule,
  ],
})
export class AppModule {}
