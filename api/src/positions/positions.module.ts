import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PositionEntity } from '../entities/position.entity';
import { PositionsController } from './positions.controller';
import { PositionsService } from './positions.service';
import { RabbitmqModule } from '../rabbitmq/rabbitmq.module';
import { FeatureFlagsModule } from '../feature-flags/feature-flags.module';

@Module({
  imports: [TypeOrmModule.forFeature([PositionEntity]), RabbitmqModule, FeatureFlagsModule],
  controllers: [PositionsController],
  providers: [PositionsService],
})
export class PositionsModule {}
