import { DataProfile, ChartRecommendation, ChartType } from '@/types';

export function recommendChart(profile: DataProfile): ChartRecommendation {
  const { numericColumns, textColumns, timeColumns, rowCount } = profile;

  // Rule 1: Time series → Line chart
  if (timeColumns.length >= 1 && numericColumns.length >= 1) {
    return {
      chartType: 'line',
      confidence: 0.92,
      reason: 'Time dimension detected with numeric values. Line chart shows trends best.',
    };
  }

  // Rule 2: Single category + single value → Bar chart
  if (textColumns.length === 1 && numericColumns.length === 1) {
    return {
      chartType: 'bar',
      confidence: 0.88,
      reason: 'One category and one value column. Bar chart compares values clearly.',
    };
  }

  // Rule 3: Single category + multiple values → Grouped bar or stacked
  if (textColumns.length === 1 && numericColumns.length >= 2 && numericColumns.length <= 5) {
    return {
      chartType: 'stacked',
      confidence: 0.85,
      reason: 'Multiple metrics per category. Stacked chart shows composition.',
    };
  }

  // Rule 4: Two text columns + values → Stacked or grouped
  if (textColumns.length === 2 && numericColumns.length >= 1) {
    return {
      chartType: 'stacked',
      confidence: 0.82,
      reason: 'Two categorical dimensions detected. Stacked chart shows hierarchy.',
    };
  }

  // Rule 5: Many categories → Pie (if few series)
  if (textColumns.length >= 1 && numericColumns.length === 1 && rowCount <= 8) {
    return {
      chartType: 'pie',
      confidence: 0.75,
      reason: 'Few categories with single value. Pie chart shows composition.',
    };
  }

  // Fallback: Bar chart
  return {
    chartType: 'bar',
    confidence: 0.60,
    reason: 'General data structure. Bar chart is versatile.',
  };
}

export function getChartTypeLabel(type: ChartType): string {
  const labels: Record<ChartType, string> = {
    line: 'Line Chart',
    bar: 'Bar Chart',
    pie: 'Pie Chart',
    stacked: 'Stacked Bar',
    stacked100: '100% Stacked Bar',
    waterfall: 'Waterfall',
    bubble: 'Bubble Chart',
    mekko: 'Mekko Chart',
    funnel: 'Funnel Chart',
    sankey: 'Sankey Diagram',
    matrix: 'Matrix Chart',
  };
  return labels[type] || type;
}
