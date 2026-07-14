import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EmailService } from './email.service';

@Injectable()
export class EmailScheduler {
  private readonly logger = new Logger(EmailScheduler.name);

  constructor(private readonly emailService: EmailService) {}

  @Cron('*/2 * * * *')
  async handleDailyHierarchyEmail(): Promise<void> {
    this.logger.log('Cron triggered: sending hierarchy report email');
    await this.emailService.sendHierarchyReport();
  }
}
