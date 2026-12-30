import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ContactType, OrganizationSize } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../common/pagination/pagination-query.dto';
export const CONTACT_TYPES = [
  'corporate',
  'university',
  'school',
  'ngo',
  'hospital',
  'government',
  'supplier',
] as const;
export const ORGANIZATION_SIZES = ['small', 'large'] as const;

export class ContactQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: CONTACT_TYPES })
  @IsOptional()
  @IsIn(CONTACT_TYPES)
  type?: ContactType;
  @ApiPropertyOptional({ enum: ORGANIZATION_SIZES })
  @IsOptional()
  @IsIn(ORGANIZATION_SIZES)
  org_size?: OrganizationSize;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
export class CreateContactDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
  @IsIn(CONTACT_TYPES)
  type!: ContactType;
  @IsOptional()
  @IsIn(ORGANIZATION_SIZES)
  orgSize?: OrganizationSize;
  @IsOptional()
  @IsString()
  @MaxLength(50)
  tin?: string;
  @IsOptional()
  @IsEmail()
  email?: string;
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isCustomer?: boolean;
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isSupplier?: boolean;
}
export class UpdateContactDto extends PartialType(CreateContactDto) {}
