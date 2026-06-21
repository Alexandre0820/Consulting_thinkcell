import { DataRow, DataProfile, ColumnProfile } from '@/types';

// Parse CSV text to data rows
export function parseCSV(text: string): DataRow[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const rows: DataRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: DataRow = {};
    headers.forEach((header, idx) => {
      const val = values[idx] ?? '';
      const num = Number(val);
      row[header] = val !== '' && !isNaN(num) ? num : val;
    });
    rows.push(row);
  }

  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// Detect if a value looks like a time/date
function isTimeValue(value: string): boolean {
  const v = value.toString().trim();
  // Years: 2023, 2024, 2025
  if (/^20\d{2}$/.test(v)) return true;
  // Quarters: Q1, Q2, 2024Q1
  if (/^Q[1-4]$/i.test(v) || /^20\d{2}Q[1-4]$/i.test(v)) return true;
  // Months: Jan, Feb, 1月, 2月
  if (/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/i.test(v)) return true;
  if (/^第?[1-12]月?$/.test(v)) return true;
  // Date formats: 2024-01, 2024/01, 2024-01-15
  if (/^20\d{2}[-/]\d{1,2}([-/]\d{1,2})?$/.test(v)) return true;
  // Half year: H1, H2
  if (/^H[1-2]$/i.test(v)) return true;
  return false;
}

// Profile each column
export function profileData(rows: DataRow[]): DataProfile {
  if (rows.length === 0) {
    return { columns: [], profiles: [], numericColumns: [], textColumns: [], timeColumns: [], rowCount: 0 };
  }

  const columns = Object.keys(rows[0]);
  const profiles: ColumnProfile[] = columns.map((col) => {
    const values = rows.map((r) => r[col]);
    const stringValues = values.map((v) => String(v).trim()).filter((v) => v !== '');
    const numericValues = values.filter((v) => typeof v === 'number' || (!isNaN(Number(v)) && v !== '')).map(Number);

    const uniqueCount = new Set(stringValues).size;
    const numericRatio = stringValues.length > 0 ? numericValues.length / stringValues.length : 0;

    // Determine role
    let role: ColumnProfile['role'] = 'text';

    // Check if column name suggests time
    const nameLower = col.toLowerCase();
    const isTimeName = /(year|month|quarter|date|week|period|time|年|月|季度|周)/i.test(nameLower);
    const isMetricName = /(revenue|sales|profit|margin|cost|amount|volume|share|收入|销售|利润|成本|数量)/i.test(nameLower);

    // Time detection: name-based OR value-based
    const timeValueRatio = stringValues.length > 0 ? stringValues.filter(isTimeValue).length / stringValues.length : 0;
    const looksLikeTime = timeValueRatio > 0.5 || (isTimeName && !isMetricName && timeValueRatio > 0.2);

    if (numericRatio > 0.7 && !looksLikeTime) {
      role = 'number';
    } else if (looksLikeTime) {
      role = 'time';
    }

    return {
      name: col,
      role,
      values,
      numericValues,
      uniqueCount,
    };
  });

  return {
    columns,
    profiles,
    numericColumns: profiles.filter((p) => p.role === 'number'),
    textColumns: profiles.filter((p) => p.role === 'text'),
    timeColumns: profiles.filter((p) => p.role === 'time'),
    rowCount: rows.length,
  };
}

// Sample data for demo
export const sampleData: DataRow[] = [
  { Year: '2023', Brand: 'Brand A', Revenue: 100, Market_Share: 25 },
  { Year: '2024', Brand: 'Brand A', Revenue: 135, Market_Share: 27 },
  { Year: '2025', Brand: 'Brand A', Revenue: 180, Market_Share: 30 },
  { Year: '2023', Brand: 'Brand B', Revenue: 120, Market_Share: 30 },
  { Year: '2024', Brand: 'Brand B', Revenue: 128, Market_Share: 26 },
  { Year: '2025', Brand: 'Brand B', Revenue: 140, Market_Share: 23 },
  { Year: '2023', Brand: 'Brand C', Revenue: 80, Market_Share: 20 },
  { Year: '2024', Brand: 'Brand C', Revenue: 110, Market_Share: 22 },
  { Year: '2025', Brand: 'Brand C', Revenue: 155, Market_Share: 26 },
  { Year: '2023', Brand: 'Brand D', Revenue: 100, Market_Share: 25 },
  { Year: '2024', Brand: 'Brand D', Revenue: 125, Market_Share: 25 },
  { Year: '2025', Brand: 'Brand D', Revenue: 125, Market_Share: 21 },
];
