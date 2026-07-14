import { Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { EmailService } from './email/email.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly emailService: EmailService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  getHealth(): string {
    return 'ok';
  }

  /** Trigger the hierarchy email immediately — use this to verify the integration */
  @Post('email/send-now')
  @HttpCode(200)
  async sendEmailNow(): Promise<{ message: string }> {
    await this.emailService.sendHierarchyReport();
    return { message: 'Email triggered. Check logs and your inbox.' };
  }
}
