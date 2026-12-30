import { IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export const ACCOUNT_TYPES = ['asset', 'liability', 'equity', 'revenue', 'expense'] as const;
export const CASH_FLOW_CATEGORIES = ['operating', 'investing', 'financing'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];
export type CashFlowCategory = (typeof CASH_FLOW_CATEGORIES)[number];

export class CreateAccountDto {
  @Matches(/^\d{4}$/, { message: 'code must be 4 digits' })
  code!: string;
  @IsString() @IsNotEmpty()
  name!: string;
  @IsIn(ACCOUNT_TYPES)
  type!: AccountType;
  @IsOptional() @IsString()
  subtype?: string;
  @IsOptional() @IsIn(CASH_FLOW_CATEGORIES)
  cashFlowCategory?: CashFlowCategory;
  @IsOptional() @IsUUID()
  parentId?: string;
}

// code and type cannot change after creation.
export class UpdateAccountDto {
  @IsOptional() @IsString() @IsNotEmpty()
  name?: string;
  @IsOptional() @IsString()
  subtype?: string;
  @IsOptional() @IsIn(CASH_FLOW_CATEGORIES)
  cashFlowCategory?: CashFlowCategory;
  @IsOptional() @IsUUID()
  parentId?: string;
  @IsOptional() @IsBoolean()
  isActive?: boolean;
}
