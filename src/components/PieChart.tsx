'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface PieChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  width?: number;
  height?: number;
}

export default function PieChart({ categories, series, theme, width = 1000, height = 500 }: PieChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || categories.length === 0 || series.length === 0) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.append('rect').attr('width', width).attr('height', height).attr('fill', theme.background);

    const values = series[0]?.values || [];
    const total = values.reduce((a, b) => a + b, 0);
    if (total === 0) return;

    const radius = Math.min(width, height) / 2 - 80;
    const cx = width / 2;
    const cy = height / 2;

    const pie = d3.pie<number>().value((d) => d).sort(null);
    const arc = d3.arc<d3.PieArcDatum<number>>().innerRadius(0).outerRadius(radius).padAngle(0.02);
    const arcLabel = d3.arc<d3.PieArcDatum<number>>().innerRadius(radius * 0.65).outerRadius(radius * 0.65);

    const g = svg.append('g').attr('transform', `translate(${cx},${cy})`);

    const pieData = pie(values);

    pieData.forEach((d, i) => {
      const color = theme.series[i % theme.series.length];
      g.append('path')
        .attr('fill', color)
        .attr('d', arc({ ...d, startAngle: d.startAngle, endAngle: d.startAngle }) as string)
        .transition().duration(700).delay(i * 100).ease(d3.easeCubicOut)
        .attrTween('d', function () {
          const interp = d3.interpolate(d.startAngle, d.endAngle);
          return (t: number) => arc({ ...d, endAngle: interp(t) }) as string;
        });

      const centroid = arcLabel.centroid(d);
      const pct = ((d.data / total) * 100).toFixed(0);
      if (Number(pct) >= 5) {
        g.append('text')
          .attr('x', centroid[0]).attr('y', centroid[1])
          .attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
          .attr('fill', '#FFFFFF').attr('font-size', '12px').attr('font-weight', '700').attr('font-family', 'Inter, Arial, sans-serif')
          .text(`${pct}%`).style('opacity', 0)
          .transition().delay(700 + i * 100).duration(200).style('opacity', 1);
      }
    });

    // Legend
    const legendG = svg.append('g');
    const ly = height - 30;
    const gap = 20;
    const widths = categories.map((c) => c.length * 7 + 22);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (categories.length - 1);
    let lx = (width - totalW) / 2;
    categories.forEach((cat, i) => {
      const color = theme.series[i % theme.series.length];
      legendG.append('rect').attr('x', lx).attr('y', ly - 5).attr('width', 10).attr('height', 10).attr('fill', color).attr('rx', 2);
      legendG.append('text').attr('x', lx + 14).attr('y', ly + 4).attr('fill', theme.text).attr('font-size', '10.5px').attr('font-weight', '500').attr('font-family', 'Inter, Arial, sans-serif').text(cat);
      lx += widths[i] + gap;
    });
  }, [categories, series, theme, width, height]);

  return <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />;
}
