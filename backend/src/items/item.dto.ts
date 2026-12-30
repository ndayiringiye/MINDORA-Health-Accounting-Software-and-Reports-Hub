import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  BillingUnit,
  ItemType,
  OrganizationSize,
  PackageComponentType,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../common/pagination/pagination-query.dto';
export const ITEM_TYPES = ['good', 'service', 'package'] as const;
export const BILLING_UNITS = [
  'unit',
  'day',
  'participant_day',
  'participant_year',
  'year',
] as const;
export const ORGANIZATION_SIZES = ['small', 'large'] as const;
export const PACKAGE_COMPONENTS = ['app', 'training', 'board'] as const;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export class ItemQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ITEM_TYPES })
  @IsOptional()
  @IsIn(ITEM_TYPES)
  type?: ItemType;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  sku!: string;
  @IsString()
  @IsNotEmpty()
  name!: string;
  @IsIn(ITEM_TYPES)
  type!: ItemType;
  @IsOptional()
  @IsUUID()
  segmentId?: string;
  @IsOptional()
  @IsUUID()
  incomeAccountId?: string;
  @IsOptional()
  @IsUUID()
  expenseAccountId?: string;
  @IsOptional()
  @IsUUID()
  inventoryAccountId?: string;
  @IsOptional()
  @IsInt()
  @Min(0)
  reorderLevel?: number;
}
export class UpdateItemDto extends PartialType(CreateItemDto) {}
export class PriceRuleDto {
  @IsIn(ORGANIZATION_SIZES)
  orgSize!: OrganizationSize;
  @IsIn(BILLING_UNITS)
  billingUnit!: BillingUnit;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minPrice!: number;
  @IsInt()
  @Min(0)
  maxPrice!: number;
  @IsInt()
  @Min(0)
  defaultPrice!: number;
  @Matches(DATE)
  @IsISO8601({ strict: true })
  validFrom!: string;
  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  validTo?: string;
}
export class PriceRulesDto {
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => PriceRuleDto)
  prices!: PriceRuleDto[];
}
export class PackageComponentDto {
  @IsIn(PACKAGE_COMPONENTS)
  component!: PackageComponentType;
  @IsInt()
  @Min(1)
  @Max(1000)
  quantity!: number;
  @IsInt()
  @Min(0)
  @Max(100)
  revenueSharePercent!: number;
}
export class PackageComponentsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => PackageComponentDto)
  components!: PackageComponentDto[];
}
