import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InterventionsController } from './interventions.controller';
import { InterventionsService } from './interventions.service';
import { Intervention } from './intervention.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Intervention])],
  controllers: [InterventionsController],
  providers: [InterventionsService],
})
export class InterventionsModule {}
