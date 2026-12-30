import { BadRequestException, StreamableFile } from '@nestjs/common';
import type { TrialBalanceQueryDto } from './reports.dto';
import type { ReportsService } from './reports.service';

type Report = Awaited<ReturnType<ReportsService['trialBalance']>>;
type Row = Report['rows'][number] & {
  compareDebit?: number;
  compareCredit?: number;
  compareBalance?: number;
};
type Result = Omit<Report, 'rows'> & {
  rows: Row[];
  compare?: { from: string | null; to: string | null; totals: Report['totals'] };
};

const DAY = 86_400_000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const parts = (date: string) => date.split('-').map(Number);
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

function yearBack(date?: string) {
  if (!date) return undefined;
  const [y, m, d] = parts(date);
  const end = lastDay(y - 1, m);
  return iso(Date.UTC(y - 1, m - 1, d === lastDay(y, m) ? end : Math.min(d, end)));
}

export function previousRange(q: TrialBalanceQueryDto, compare: string): TrialBalanceQueryDto {
  if (compare === 'previous_year') {
    if (!q.as_of && !q.to) throw new BadRequestException('compare needs as_of or to');
    return { from: yearBack(q.from), to: yearBack(q.to), as_of: yearBack(q.as_of) };
  }
  if (!q.from || !q.to) throw new BadRequestException('previous_period needs from and to');
  const [fy, fm, fd] = parts(q.from);
  const [ty, tm, td] = parts(q.to);
  if (fd === 1 && td === lastDay(ty, tm)) {
    const months = (ty - fy) * 12 + tm - fm + 1;
    return { from: iso(Date.UTC(fy, fm - 1 - months, 1)), to: iso(Date.UTC(fy, fm - 1, 0)) };
  }
  const from = Date.parse(q.from);
  const length = Date.parse(q.to) - from + DAY;
  return { from: iso(from - length), to: iso(from - DAY) };
}

export function withCompare(current: Report, previous: Report): Result {
  const old = new Map(previous.rows.map((r) => [r.accountId, r]));
  return {
    ...current,
    compare: { from: previous.from, to: previous.to, totals: previous.totals },
    rows: current.rows.map((r) => ({
      ...r,
      compareDebit: old.get(r.accountId)?.debit ?? 0,
      compareCredit: old.get(r.accountId)?.credit ?? 0,
      compareBalance: old.get(r.accountId)?.balance ?? 0,
    })),
  };
}

function table(report: Result): (string | number)[][] {
  const head: (string | number)[] = ['Code', 'Account', 'Debit', 'Credit', 'Balance'];
  if (report.compare) head.push('Prev debit', 'Prev credit', 'Prev balance');
  const rows = report.rows.map((r) => {
    const row: (string | number)[] = [r.accountCode, r.accountName, r.debit, r.credit, r.balance];
    if (report.compare) row.push(r.compareDebit ?? 0, r.compareCredit ?? 0, r.compareBalance ?? 0);
    return row;
  });
  const total: (string | number)[] = ['', 'TOTAL', report.totals.debit, report.totals.credit, report.difference];
  if (report.compare) {
    const t = report.compare.totals;
    total.push(t.debit, t.credit, t.debit - t.credit);
  }
  return [head, ...rows, total];
}

const period = (from: string | null, to: string | null) =>
  `${from ?? 'beginning'} to ${to ?? 'latest'}`;

const cell = (v: string | number) => {
  if (typeof v === 'number') return String(v);
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
};

function toCsv(report: Result): Buffer {
  const lines = table(report).map((row) => row.map(cell).join(','));
  return Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
}

function toPdf(report: Result): Buffer {
  const [width, height] = report.compare ? [842, 595] : [595, 842];
  const format = (row: (string | number)[]) =>
    row
      .map((v, i) =>
        i === 0 ? String(v).padEnd(6) : i === 1 ? String(v).slice(0, 30).padEnd(31) : String(v).padStart(16),
      )
      .join('');
  const [head, ...rows] = table(report).map(format);
  const title = ['Trial Balance (RWF)', `Period: ${period(report.from, report.to)}`];
  if (report.compare) title.push(`Compared with: ${period(report.compare.from, report.compare.to)}`);
  const size = Math.floor((height - 80) / 12) - title.length - 2;
  const text = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF]/g, '?').replace(/[\\()]/g, '\\$&');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>',
  ];
  const kids: string[] = [];
  for (let start = 0; start < rows.length; start += size) {
    const page = [...title, '', head, ...rows.slice(start, start + size)];
    const stream =
      `BT /F1 9 Tf 12 TL 40 ${height - 40} Td\n` +
      page.map((l) => `(${text(l)}) Tj T*`).join('\n') +
      '\nET';
    const id = objects.length + 1;
    kids.push(`${id} 0 R`);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${id + 1} 0 R >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = pdf.length;
  pdf +=
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
    offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('') +
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, 'latin1');
}

export function exportReport(report: Result, format?: string) {
  if (format !== 'csv' && format !== 'pdf') return report;
  return new StreamableFile(format === 'csv' ? toCsv(report) : toPdf(report), {
    type: format === 'csv' ? 'text/csv; charset=utf-8' : 'application/pdf',
    disposition: `attachment; filename="trial-balance.${format}"`,
  });
}
