import { BadRequestException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
export function assertBalanced(
  lines: { debit: number | bigint; credit: number | bigint }[],
) {
  if (lines.length < 2) {
    throw new BadRequestException('An entry needs at least two lines');
  }
  let debit = BigInt(0);
  let credit = BigInt(0);
  for (const line of lines) {
    const d = BigInt(line.debit);
    const c = BigInt(line.credit);
    if (d < 0 || c < 0 || d > 0 === c > 0) {
      throw new BadRequestException(
        'Each line needs either a debit or a credit above zero',
      );
    }
    debit += d;
    credit += c;
  }
  if (debit !== credit) {
    throw new BadRequestException(
      `Entry is not balanced: debits ${debit}, credits ${credit}`,
    );
  }
}
export async function assertAccounts(
  tx: Prisma.TransactionClient,
  ids: string[],
) {
  const unique = [...new Set(ids)];
  const found = await tx.account.count({
    where: { id: { in: unique }, isActive: true },
  });
  if (found !== unique.length) {
    throw new BadRequestException('An account is missing or inactive');
  }
}