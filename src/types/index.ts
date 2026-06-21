// ConsultChart Type Definitions

export interface DataRow {
  [key: string]: string | number;
}

export interface ColumnProfile {
  name: string;
  role: 'time' | 'number' | 'text';
  values: (string | number)[];
  numericValues: number[];
  uniqueCount: number;
}

export interface DataProfile {
  columns: string[];
  profiles: ColumnProfile[];
  numericColumns: ColumnProfile[];
  textColumns: ColumnProfile[];
  timeColumns: ColumnProfile[];
  rowCount: number;
}

export interface ChartRecommendation {
  chartType: ChartType;
  confidence: number;
  reason: string;
}

export type ChartType = 'line' | 'bar' | 'pie' | 'stacked' | 'stacked100' | 'waterfall' | 'bubble' | 'mekko' | 'funnel' | 'sankey' | 'matrix';

export interface Series {
  name: string;
  values: number[];
  color?: string;
}

export interface ChartData {
  categories: string[];
  series: Series[];
  title: string;
  subtitle: string;
}

export interface Theme {
  id: string;
  name: string;
  firm?: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  grid: string;
  text: string;
  muted: string;
  series: string[];
  positive?: string;
  negative?: string;
  total?: string;
}

export interface ChartConfig {
  type: ChartType;
  theme: Theme;
  showGrid: boolean;
  showLegend: boolean;
  fontSize: number;
  title: string;
  subtitle: string;
}
