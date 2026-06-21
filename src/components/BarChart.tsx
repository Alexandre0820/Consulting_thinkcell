'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface BarChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  title?: string;
  subtitle?: string;
  showGrid?: boolean;
  showLegend?: boolean;
  width?: number;
  height?: number;
}

export default function BarChart({ categories, series, theme, title = '', subtitle = '', showGrid = true, showLegend = true, width = 1000, height = 500 }: BarChartProps) {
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

    const x0 = d3.scaleBand().domain(categories).range([0, innerW]).padding(0.3);
    const x1 = d3.scaleBand().domain(series.map((_, i) => String(i))).range([0, x0.bandwidth()]).padding(0.05);
    const allValues = series.flatMap((s) => s.values);
    const yMax = d3.max(allValues) || 100;
    const y = d3.scaleLinear().domain([0, yMax * 1.12]).range([innerH, 0]);

    if (showGrid) {
      const ticks = y.ticks(5);
      ticks.forEach((tick) => {
        g.append('line').attr('x1', 0).attr('y1', y(tick)).attr('x2', innerW).attr('y2', y(tick)).attr('stroke', theme.grid).attr('stroke-width', 1).attr('stroke-dasharray', '2,3');
        g.append('text').attr('x', -10).attr('y', y(tick) + 4).attr('text-anchor', 'end').attr('fill', theme.muted).attr('font-size', '10px').attr('font-family', 'Inter, Arial, sans-serif').text(tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick);
      });
    }

    g.append('line').attr('x1', 0).attr('y1', innerH).attr('x2', innerW).attr('y2', innerH).attr('stroke', theme.grid).attr('stroke-width', 1);

    categories.forEach((cat) => {
      g.append('text').attr('x', (x0(cat) ?? 0) + x0.bandwidth() / 2).attr('y', innerH + 24).attr('text-anchor', 'middle').attr('fill', theme.text).attr('font-size', '11px').attr('font-weight', '600').attr('font-family', 'Inter, Arial, sans-serif').text(cat);
    });

    series.forEach((s, si) => {
      const color = s.color || theme.series[si % theme.series.length];
      s.values.forEach((val, i) => {
        const cat = categories[i];
        const cx = (x0(cat) ?? 0) + (x1(String(si)) ?? 0);
        const barW = x1.bandwidth();
        const barH = innerH - y(val);
        g.append('rect')
          .attr('x', cx).attr('y', innerH).attr('width', barW).attr('height', 0).attr('fill', color).attr('rx', 2)
          .transition().duration(600).delay(si * 80 + i * 30).ease(d3.easeCubicOut)
          .attr('y', y(val)).attr('height', barH);
        g.append('text')
          .attr('x', cx + barW / 2).attr('y', y(val) - 6)
          .attr('text-anchor', 'middle').attr('fill', color).attr('font-size', '9px').attr('font-weight', '700').attr('font-family', 'Inter, Arial, sans-serif')
          .text(val).style('opacity', 0)
          .transition().delay(600 + si * 80 + i * 30).duration(200).style('opacity', 1);
      });
    });

    if (showLegend && series.length > 1) {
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
        legendG.append('text').attr('x', lx + swatch + 5).attr('y', ly + 3.5).attr('fill', theme.text).attr('font-size', '10.5px').attr('font-weight', '500').attr('font-family', 'Inter, Arial, sans-serif').text(s.name);
        lx += widths[i] + gap;
      });
    }
  }, [categories, series, theme, title, subtitle, showGrid, showLegend, width, height]);

  return <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />;
}
