import type { Prisma } from '@prisma/client';
import type { NumberSequencesService } from '../../settings/number-sequences.service';
import { PostingService } from './posting.service';
function fakeTx(periodStatus: string, credit = 1000) {
  const entry = {
    id: 'e1',
    number: 'JE-00001',
    date: new Date('2026-12-15'),
    lines: [
      { accountId: 'a', debit: BigInt(1000), credit: BigInt(0) },
      { accountId: 'b', debit: BigInt(0), credit: BigInt(credit) },
    ],
  };
  const create = jest.fn().mockResolvedValue({ id: 'e2' });
  const tx = {
    journalEntry: {
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      findUnique: jest.fn().mockResolvedValue(entry),
      create,
    },
    account: { count: jest.fn().mockResolvedValue(2) },
    $queryRaw: jest.fn().mockResolvedValue([{ status: periodStatus }]),
  } as unknown as Prisma.TransactionClient;
  return { tx, create };
}
const service = new PostingService({
  next: jest.fn().mockResolvedValue('JE-00002'),
} as unknown as NumberSequencesService);
describe('PostingService', () => {
  it('posts a balanced entry in an open period', async () => {
    await expect(service.postDraft(fakeTx('open').tx, 'e1')).resolves.toBeUndefined();
  });
  it('rejects an unbalanced entry', async () => {
    await expect(service.postDraft(fakeTx('open', 900).tx, 'e1')).rejects.toThrow(
      'not balanced',
    );
  });
  it('rejects posting into a closed period', async () => {
    await expect(service.postDraft(fakeTx('closed').tx, 'e1')).rejects.toThrow(
      'is closed',
    );
  });
  it('rejects a reversal into a closed period', async () => {
    const { tx, create } = fakeTx('closed');
    await expect(
      service.reverse(tx, 'e1', { date: '2026-12-20' }, 'u1'),
    ).rejects.toThrow('is closed');
    expect(create).not.toHaveBeenCalled();
  });
});