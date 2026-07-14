import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FeatureFlagsService {
  private readonly isDev: boolean;

  constructor(private readonly config: ConfigService) {
    this.isDev = this.config.get<string>('NODE_ENV', 'development') !== 'production';
  }


  get allowEditPositions(): boolean {
    return this.resolveFlag('ALLOW_EDIT_POSITIONS', this.isDev);
  }

  private resolveFlag(key: string, defaultValue: boolean): boolean {
    const raw = this.config.get<string>(key);
    if (raw === undefined || raw === null || raw === '') return defaultValue;
    return raw.toLowerCase() === 'true';
  }
}
