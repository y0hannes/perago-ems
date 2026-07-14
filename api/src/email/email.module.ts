import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PositionEntity } from '../entities/position.entity';
import { PositionsService } from '../positions/positions.service';
import { RabbitmqModule } from '../rabbitmq/rabbitmq.module';
import { EmailService } from './email.service';
import { EmailScheduler } from './email.scheduler';

@Module({
  imports: [
    TypeOrmModule.forFeature([PositionEntity]),
    RabbitmqModule,
  ],
  providers: [PositionsService, EmailService, EmailScheduler],
  exports: [EmailService],
})
export class EmailModule {}
