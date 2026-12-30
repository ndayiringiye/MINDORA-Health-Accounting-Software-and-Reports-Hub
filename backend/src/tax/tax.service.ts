import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateTaxRateDto,
  CreateWhtTypeDto,
  UpdateTaxRateDto,
  UpdateWhtTypeDto,
} from './tax.dto';

@Injectable()
export class TaxService {
  constructor(private readonly prisma: PrismaService) {}

  findTaxRates() {
    return this.prisma.taxRate.findMany({ orderBy: { validFrom: 'desc' } });
  }

  async findTaxRate(id: string) {
    const record = await this.prisma.taxRate.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Tax rate not found');
    return record;
  }

  createTaxRate(dto: CreateTaxRateDto, actorId: string) {
    return this.prisma.taxRate.create({
      data: {
        ...dto,
        validFrom: new Date(dto.validFrom),
        createdBy: actorId,
      },
    });
  }

  async updateTaxRate(id: string, dto: UpdateTaxRateDto) {
    await this.findTaxRate(id);
    return this.prisma.taxRate.update({
      where: { id },
      data: {
        ...dto,
        validFrom: dto.validFrom ? new Date(dto.validFrom) : undefined,
      },
    });
  }

  async removeTaxRate(id: string) {
    await this.findTaxRate(id);
    await this.prisma.taxRate.delete({ where: { id } });
    return { deleted: true };
  }

  findWhtTypes() {
    return this.prisma.whtType.findMany({ orderBy: { validFrom: 'desc' } });
  }

  async findWhtType(id: string) {
    const record = await this.prisma.whtType.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('WHT type not found');
    return record;
  }

  createWhtType(dto: CreateWhtTypeDto, actorId: string) {
    return this.prisma.whtType.create({
      data: {
        ...dto,
        validFrom: new Date(dto.validFrom),
        createdBy: actorId,
      },
    });
  }

  async updateWhtType(id: string, dto: UpdateWhtTypeDto) {
    await this.findWhtType(id);
    return this.prisma.whtType.update({
      where: { id },
      data: {
        ...dto,
        validFrom: dto.validFrom ? new Date(dto.validFrom) : undefined,
      },
    });
  }

  async removeWhtType(id: string) {
    await this.findWhtType(id);
    await this.prisma.whtType.delete({ where: { id } });
    return { deleted: true };
  }
}
