
import {
  Injectable,
  OnApplicationBootstrap,
  Logger,
} from '@nestjs/common';

import { UsersService } from './user.service.js';

@Injectable()
export class UsersBootstrap implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersBootstrap.name);

  constructor(
    private readonly usersService: UsersService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    try {
      await this.usersService.createAdmin();

      this.logger.log('Initial admin account verified successfully.');
    } catch (error) {
      this.logger.error('Failed to initialize admin account', error);
      throw error;
    }
  }
}
