import { Public } from './common/guards/decorators';
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
@Public()
@Controller('health')
export class AppController {
  constructor(private readonly prisma: PrismaService) {}
  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok', database: 'up' };
  }
}

