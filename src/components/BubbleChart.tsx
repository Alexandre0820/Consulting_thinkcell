'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface BubbleChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  width?: number;
  height?: number;
}

export default function BubbleChart({ categories, series, theme, width = 1000, height = 500 }: BubbleChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || categories.length === 0 || series.length < 2) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 30, right: 40, bottom: 60, left: 60 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.append('rect').attr('width', width).attr('height', height).attr('fill', theme.background);
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const xValues = series[0]?.values || [];
    const yValues = series[1]?.values || [];
    const sizeValues = series[2]?.values || xValues.map(() => 50);

    const xMax = d3.max(xValues) || 100;
    const yMax = d3.max(yValues) || 100;
    const sizeMax = d3.max(sizeValues) || 100;

    const x = d3.scaleLinear().domain([0, xMax * 1.15]).range([0, innerW]);
    const y = d3.scaleLinear().domain([0, yMax * 1.15]).range([innerH, 0]);
    const size = d3.scaleSqrt().domain([0, sizeMax]).range([8, 40]);

    // Grid
    const ticks = y.ticks(5);
    ticks.forEach((tick) => {
      g.append('line').attr('x1', 0).attr('y1', y(tick)).attr('x2', innerW).attr('y2', y(tick)).attr('stroke', theme.grid).attr('stroke-width', 1).attr('stroke-dasharray', '2,3');
      g.append('text').attr('x', -10).attr('y', y(tick) + 4).attr('text-anchor', 'end').attr('fill', theme.muted).attr('font-size', '10px').text(tick);
    });

    const xTicks = x.ticks(5);
    xTicks.forEach((tick) => {
      g.append('line').attr('x1', x(tick)).attr('y1', 0).attr('x2', x(tick)).attr('y2', innerH).attr('stroke', theme.grid).attr('stroke-width', 1).attr('stroke-dasharray', '2,3');
      g.append('text').attr('x', x(tick)).attr('y', innerH + 24).attr('text-anchor', 'middle').attr('fill', theme.muted).attr('font-size', '10px').text(tick);
    });

    g.append('line').attr('x1', 0).attr('y1', innerH).attr('x2', innerW).attr('y2', innerH).attr('stroke', theme.grid).attr('stroke-width', 1);
    g.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', innerH).attr('stroke', theme.grid).attr('stroke-width', 1);

    // Bubbles
    categories.forEach((cat, i) => {
      const cx = x(xValues[i] || 0);
      const cy = y(yValues[i] || 0);
      const r = size(sizeValues[i] || 50);
      const color = theme.series[i % theme.series.length];

      g.append('circle')
        .attr('cx', cx).attr('cy', cy).attr('r', 0).attr('fill', color).attr('opacity', 0.7).attr('stroke', color).attr('stroke-width', 1.5)
        .transition().duration(500).delay(i * 80).ease(d3.easeCubicOut)
        .attr('r', r);

      g.append('text')
        .attr('x', cx).attr('y', cy + 4)
        .attr('text-anchor', 'middle').attr('fill', '#FFFFFF').attr('font-size', '10px').attr('font-weight', '600')
        .text(cat).style('opacity', 0)
        .transition().delay(500 + i * 80).duration(200).style('opacity', 1);
    });

    // Axis labels
    g.append('text').attr('x', innerW / 2).attr('y', innerH + 48).attr('text-anchor', 'middle').attr('fill', theme.muted).attr('font-size', '11px').text(series[0]?.name || 'X');
    g.append('text').attr('x', -innerH / 2).attr('y', -45).attr('text-anchor', 'middle').attr('fill', theme.muted).attr('font-size', '11px').attr('transform', 'rotate(-90)').text(series[1]?.name || 'Y');
  }, [categories, series, theme, width, height]);

  return <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />;
}
