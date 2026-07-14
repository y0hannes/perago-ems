import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FEATURE_FLAG_KEY } from './feature-flag.decorator';
import { FeatureFlagsService } from './feature-flags.service';


@Injectable()
export class FeatureFlagGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly featureFlags: FeatureFlagsService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const flagName = this.reflector.getAllAndOverride<string>(FEATURE_FLAG_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No flag required — let the request through
    if (!flagName) return true;

    const isEnabled = this.featureFlags[flagName as keyof FeatureFlagsService];

    if (typeof isEnabled !== 'boolean') {
      throw new Error(
        `FeatureFlagGuard: unknown flag "${flagName}". ` +
        `Add it as a getter on FeatureFlagsService.`,
      );
    }

    if (!isEnabled) {
      throw new ForbiddenException(
        `This action is disabled in the current environment.`,
      );
    }

    return true;
  }
}
