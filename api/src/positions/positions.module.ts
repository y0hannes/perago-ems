import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PositionEntity } from '../entities/position.entity';
import { PositionsController } from './positions.controller';
import { PositionsService } from './positions.service';
import { RabbitmqModule } from '../rabbitmq/rabbitmq.module';

@Module({
  imports: [TypeOrmModule.forFeature([PositionEntity]), RabbitmqModule],
  controllers: [PositionsController],
  providers: [PositionsService],
})
export class PositionsModule {}
