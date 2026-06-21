'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface MekkoChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  width?: number;
  height?: number;
}

export default function MekkoChart({ categories, series, theme, width = 1000, height = 500 }: MekkoChartProps) {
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

    // Calculate totals per category (for width)
    const totals = categories.map((_, i) => series.reduce((sum, s) => sum + (s.values[i] || 0), 0));
    const grandTotal = totals.reduce((a, b) => a + b, 0);

    // Calculate cumulative widths
    const cumWidths: number[] = [0];
    totals.forEach((t) => { cumWidths.push(cumWidths[cumWidths.length - 1] + (t / grandTotal) * innerW); });

    // Build stacked data for heights (100% within each category)
    categories.forEach((cat, ci) => {
      const total = totals[ci] || 1;
      let cumY = 0;
      series.forEach((s, si) => {
        const val = s.values[ci] || 0;
        const pct = val / total;
        const barX = cumWidths[ci];
        const barW = cumWidths[ci + 1] - cumWidths[ci];
        const barY = innerH - (cumY + pct) * innerH;
        const barH = pct * innerH;
        const color = s.color || theme.series[si % theme.series.length];

        g.append('rect')
          .attr('x', barX).attr('y', innerH).attr('width', barW).attr('height', 0).attr('fill', color).attr('rx', 1)
          .transition().duration(500).delay(si * 60 + ci * 30).ease(d3.easeCubicOut)
          .attr('y', barY).attr('height', barH);

        if (pct >= 0.08) {
          g.append('text')
            .attr('x', barX + barW / 2).attr('y', barY + barH / 2 + 4)
            .attr('text-anchor', 'middle').attr('fill', '#FFFFFF').attr('font-size', '10px').attr('font-weight', '600')
            .text(`${(pct * 100).toFixed(0)}%`).style('opacity', 0)
            .transition().delay(500 + si * 60 + ci * 30).duration(200).style('opacity', 1);
        }
        cumY += pct;
      });

      // Category label
      g.append('text')
        .attr('x', cumWidths[ci] + (cumWidths[ci + 1] - cumWidths[ci]) / 2).attr('y', innerH + 24)
        .attr('text-anchor', 'middle').attr('fill', theme.text).attr('font-size', '11px').attr('font-weight', '600')
        .text(cat);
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
  }, [categories, series, theme, width, height]);

  return <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />;
}
