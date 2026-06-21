'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface StackedBarChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  width?: number;
  height?: number;
  normalized?: boolean;
}

export default function StackedBarChart({ categories, series, theme, width = 1000, height = 500, normalized = false }: StackedBarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || categories.length === 0 || series.length === 0) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 30, right: 40, bottom: 60, left: 60 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.append('rect').attr('width', width).attr('height', height).attr('fill', theme.background);
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Calculate totals per category
    const totals = categories.map((_, i) => series.reduce((sum, s) => sum + (s.values[i] || 0), 0));

    // Build stacked data
    const stack = d3.stack<{ [key: string]: number }>()
      .keys(series.map((_, i) => String(i)))
      .order(d3.stackOrderNone)
      .offset(normalized ? d3.stackOffsetExpand : d3.stackOffsetNone);

    const data = categories.map((cat, i) => {
      const row: { [key: string]: number } = { category: cat } as any;
      series.forEach((s, si) => { row[String(si)] = s.values[i] || 0; });
      return row;
    });

    const stacked = stack(data);
    const yMax = normalized ? 1 : d3.max(stacked[stacked.length - 1], (d) => d[1]) || 100;

    const x = d3.scaleBand().domain(categories).range([0, innerW]).padding(0.25);
    const y = d3.scaleLinear().domain([0, yMax * 1.1]).range([innerH, 0]);

    // Grid
    const ticks = y.ticks(5);
    ticks.forEach((tick) => {
      g.append('line').attr('x1', 0).attr('y1', y(tick)).attr('x2', innerW).attr('y2', y(tick)).attr('stroke', theme.grid).attr('stroke-width', 1).attr('stroke-dasharray', '2,3');
      g.append('text').attr('x', -10).attr('y', y(tick) + 4).attr('text-anchor', 'end').attr('fill', theme.muted).attr('font-size', '10px').text(normalized ? `${(tick * 100).toFixed(0)}%` : tick);
    });

    g.append('line').attr('x1', 0).attr('y1', innerH).attr('x2', innerW).attr('y2', innerH).attr('stroke', theme.grid).attr('stroke-width', 1);

    categories.forEach((cat, i) => {
      g.append('text').attr('x', (x(cat) ?? 0) + x.bandwidth() / 2).attr('y', innerH + 24).attr('text-anchor', 'middle').attr('fill', theme.text).attr('font-size', '11px').attr('font-weight', '600').text(cat);
      // Total label on top
      if (!normalized) {
        g.append('text').attr('x', (x(cat) ?? 0) + x.bandwidth() / 2).attr('y', y(totals[i] / (yMax * 1.1) * yMax) - 6).attr('text-anchor', 'middle').attr('fill', theme.text).attr('font-size', '10px').attr('font-weight', '700').text(totals[i]);
      }
    });

    // Bars
    stacked.forEach((layer, li) => {
      const color = theme.series[li % theme.series.length];
      layer.forEach((d, i) => {
        const cat = categories[i];
        const barX = x(cat) ?? 0;
        const barW = x.bandwidth();
        const barY = y(d[1]);
        const barH = y(d[0]) - y(d[1]);

        g.append('rect')
          .attr('x', barX).attr('y', innerH).attr('width', barW).attr('height', 0).attr('fill', color).attr('rx', 1)
          .transition().duration(500).delay(li * 60 + i * 20).ease(d3.easeCubicOut)
          .attr('y', barY).attr('height', barH);

        // Percentage label inside bar
        if (barH > 20) {
          const pct = normalized
            ? ((d[1] - d[0]) * 100).toFixed(0)
            : (((d[1] - d[0]) / totals[i]) * 100).toFixed(0);
          g.append('text')
            .attr('x', barX + barW / 2).attr('y', barY + barH / 2 + 4)
            .attr('text-anchor', 'middle').attr('fill', '#FFFFFF').attr('font-size', '9px').attr('font-weight', '600')
            .text(`${pct}%`).style('opacity', 0)
            .transition().delay(500 + li * 60 + i * 20).duration(200).style('opacity', 1);
        }
      });
    });

    // Legend
    if (series.length > 1) {
      const legendG = svg.append('g');
      const swatch = 8;
      const gap = 22;
      const widths = series.map((s) => s.name.length * 6.5 + swatch + 14);
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (series.length - 1);
      let lx = (width - totalW) / 2;
      const ly = height - 14;
      series.forEach((s, i) => {
        const color = s.color || theme.series[i % theme.series.length];
        legendG.append('rect').attr('x', lx).attr('y', ly - swatch / 2).attr('width', swatch).attr('height', swatch).attr('fill', color).attr('rx', 1.5);
        legendG.append('text').attr('x', lx + swatch + 5).attr('y', ly + 3.5).attr('fill', theme.text).attr('font-size', '10.5px').attr('font-weight', '500').text(s.name);
        lx += widths[i] + gap;
      });
    }
  }, [categories, series, theme, width, height, normalized]);

  return <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />;
}
