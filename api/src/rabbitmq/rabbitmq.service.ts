import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class RabbitmqService implements OnModuleInit {
  private readonly logger = new Logger(RabbitmqService.name);

  constructor(@Inject('RABBITMQ_CLIENT') private readonly client: ClientProxy) {}

  async onModuleInit() {
    try {
      await this.client.connect();
      this.logger.log('Connected to RabbitMQ');
    } catch (error) {
      this.logger.warn('RabbitMQ not available at startup — events will be dropped until connection is established.');
    }
  }

  /**
   * Fire-and-forget publish. If RabbitMQ is down, the error is logged
   * but does NOT propagate — the EMS continues to work normally.
   */
  publish(routingKey: string, payload: object): void {
    this.client.emit(routingKey, payload).subscribe({
      error: (err) => {
        this.logger.error(`Failed to publish [${routingKey}]: ${err?.message}`);
      },
    });
  }
}
