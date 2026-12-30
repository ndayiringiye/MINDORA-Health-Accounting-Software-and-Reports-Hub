import type { AccountType, CashFlowCategory } from './account.dto';

type Row = [code: string, name: string, type: AccountType, cashFlow?: CashFlowCategory];
// Cash-flow categories are a suggestion: ask the accountant to confirm them.
export const CHART_OF_ACCOUNTS: Row[] = [
  ['1000', 'Cash', 'asset'],
  ['1100', 'Receivables', 'asset', 'operating'],
  ['1150', 'WHT receivable', 'asset', 'operating'],
  ['1200', 'Inventory', 'asset', 'operating'],
  ['1300', 'Prepaid expenses', 'asset', 'operating'],
  ['1500', 'Fixed assets', 'asset', 'investing'],
  ['1590', 'Accumulated depreciation', 'asset', 'operating'],
  ['2000', 'Payables', 'liability', 'operating'],
  ['2100', 'WHT payable', 'liability', 'operating'],
  ['2150', 'VAT payable', 'liability', 'operating'],
  ['2200', 'Deferred revenue', 'liability', 'operating'],
  ['2300', 'Deposits held', 'liability', 'operating'],
  ['3000', 'Capital', 'equity', 'financing'],
  ['3100', 'Grants', 'equity', 'financing'],
  ['3200', 'Drawings', 'equity', 'financing'],
  ['3300', 'Retained earnings', 'equity'],
  ['4000', 'Board revenue', 'revenue', 'operating'],
  ['4100', 'Training revenue', 'revenue', 'operating'],
  ['4200', 'Subscription revenue', 'revenue', 'operating'],
  ['5000', 'Cost of goods sold', 'expense', 'operating'],
  ['5100', 'Training delivery costs', 'expense', 'operating'],
  ['6000', 'Operating expenses', 'expense', 'operating'],
  ['1010', 'Bank', 'asset'],
  ['2400', 'Loans', 'liability', 'financing'],
  ['6100', 'Salaries', 'expense', 'operating'],
  ['6200', 'Rent', 'expense', 'operating'],
  ['6300', 'Transport', 'expense', 'operating'],
];
