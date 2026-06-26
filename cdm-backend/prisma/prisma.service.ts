import {
  Injectable,
  OnModuleInit,
  INestApplication,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Connected to database');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown database error';

      this.logger.warn(
        `Database connection unavailable during startup. The API will keep running and Prisma will retry on demand. ${message}`,
      );
    }
  }

  async enableShutdownHooks(app: INestApplication) {
    // @ts-ignore: 'beforeExit' is valid but not typed in Prisma v6
    this.$on('beforeExit', async () => {
      await app.close();
    });
  }
}
