import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { Device } from './devices/device.entity';
import { DevicesModule } from './devices/devices.module';
import { Intervention } from './interventions/intervention.entity';
import { InterventionsModule } from './interventions/interventions.module';
import { PartsModule } from './parts/parts.module';
import { SparePart } from './parts/spare-part.entity';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: Number(configService.get<string>('DB_PORT', '3306')),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_DATABASE', 'repair_shop'),
        entities: [User, SparePart, Device, Intervention],
        synchronize: true,
      }),
    }),
    AuthModule,
    UsersModule,
    PartsModule,
    DevicesModule,
    InterventionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
