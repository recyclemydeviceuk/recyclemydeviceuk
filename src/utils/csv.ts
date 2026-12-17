/** One CSV column: its heading and how to read it from a row. */
export type CsvColumn<T> = [heading: string, value: (row: T) => unknown];

/**
 * Quotes every value. Text starting with = + - or @ gets a leading ' so a spreadsheet shows it as text: customers
 * type some of these values, and a spreadsheet would otherwise run them as a formula. Plain numbers are left alone.
 */
function cell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  const text = Array.isArray(value) ? value.join(', ') : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv<T>(columns: CsvColumn<T>[], rows: T[]): string {
  const lines = [columns.map(([heading]) => cell(heading)), ...rows.map((row) => columns.map(([, value]) => cell(value(row))))];
  return lines.map((line) => line.join(',')).join('\r\n');
}

/** Saves the rows as "name-2026-12-17.csv". */
export function downloadCsv<T>(name: string, columns: CsvColumn<T>[], rows: T[]) {
  // The first character tells Excel the file is UTF-8, so £ and accents show correctly
  const file = new Blob(['﻿', toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = `${name}-${new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' })}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}
