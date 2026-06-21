'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface WaterfallChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  width?: number;
  height?: number;
}

export default function WaterfallChart({ categories, series, theme, width = 1000, height = 500 }: WaterfallChartProps) {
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

    const values = series[0]?.values || [];
    let running = 0;
    const waterfallData = values.map((val, i) => {
      const start = running;
      running += val;
      return { category: categories[i], value: val, start, end: running, isPositive: val >= 0 };
    });

    const yMin = d3.min(waterfallData, (d) => Math.min(d.start, d.end)) || 0;
    const yMax = d3.max(waterfallData, (d) => Math.max(d.start, d.end)) || 100;

    const x = d3.scaleBand().domain(categories).range([0, innerW]).padding(0.3);
    const y = d3.scaleLinear().domain([yMin * 1.1, yMax * 1.1]).range([innerH, 0]);

    // Grid
    const ticks = y.ticks(5);
    ticks.forEach((tick) => {
      g.append('line').attr('x1', 0).attr('y1', y(tick)).attr('x2', innerW).attr('y2', y(tick)).attr('stroke', theme.grid).attr('stroke-width', 1).attr('stroke-dasharray', '2,3');
      g.append('text').attr('x', -10).attr('y', y(tick) + 4).attr('text-anchor', 'end').attr('fill', theme.muted).attr('font-size', '10px').text(tick);
    });

    g.append('line').attr('x1', 0).attr('y1', innerH).attr('x2', innerW).attr('y2', innerH).attr('stroke', theme.grid).attr('stroke-width', 1);

    categories.forEach((cat) => {
      g.append('text').attr('x', (x(cat) ?? 0) + x.bandwidth() / 2).attr('y', innerH + 24).attr('text-anchor', 'middle').attr('fill', theme.text).attr('font-size', '11px').attr('font-weight', '600').text(cat);
    });

    // Bars
    waterfallData.forEach((d, i) => {
      const color = d.isPositive ? (theme.positive || '#22C55E') : (theme.negative || '#EF4444');
      const barY = y(Math.max(d.start, d.end));
      const barH = Math.abs(y(d.start) - y(d.end));
      g.append('rect')
        .attr('x', x(d.category) ?? 0).attr('y', innerH).attr('width', x.bandwidth()).attr('height', 0).attr('fill', color).attr('rx', 2)
        .transition().duration(600).delay(i * 80).ease(d3.easeCubicOut)
        .attr('y', barY).attr('height', barH);
      g.append('text')
        .attr('x', (x(d.category) ?? 0) + x.bandwidth() / 2).attr('y', barY - 6)
        .attr('text-anchor', 'middle').attr('fill', color).attr('font-size', '10px').attr('font-weight', '700')
        .text(`${d.isPositive ? '+' : ''}${d.value}`).style('opacity', 0)
        .transition().delay(600 + i * 80).duration(200).style('opacity', 1);
    });
  }, [categories, series, theme, width, height]);

  return <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />;
}
