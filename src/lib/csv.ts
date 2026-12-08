/**
 * Minimal RFC 4180 CSV writer with spreadsheet formula-injection protection.
 * Cells starting with = + - @ (or tab / CR) are prefixed with an apostrophe so
 * spreadsheet apps treat them as text, not formulas.
 */
export function toCsvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let text = value instanceof Date ? value.toISOString() : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  if (/[",\n\r]/.test(text) || text.startsWith("'")) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(toCsvCell).join(',')]
  for (const row of rows) lines.push(row.map(toCsvCell).join(','))
  // BOM so Excel detects UTF-8 (names and messages may contain accents).
  return `﻿${lines.join('\r\n')}\r\n`
}
