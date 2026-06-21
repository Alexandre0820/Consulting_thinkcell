'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Series, Theme } from '@/types';

interface LineChartProps {
  categories: string[];
  series: Series[];
  theme: Theme;
  title?: string;
  subtitle?: string;
  commentaryTitle?: string;
  commentary?: string;
  commentaryFontSize?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  width?: number;
  height?: number;
}

export default function LineChart({
  categories,
  series,
  theme,
  title = '',
  subtitle = '',
  commentaryTitle = 'ANALYST COMMENTARY',
  commentary = '',
  commentaryFontSize = 12,
  showGrid = true,
  showLegend = true,
  width = 1000,
  height = 500,
}: LineChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || categories.length === 0 || series.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const hasTitle = title.length > 0;
    const hasCommentary = commentary.length > 0;
    const commentaryWidth = hasCommentary ? 280 : 0;
    const margin = {
      top: hasTitle ? 25 : 35,
      right: 40,
      bottom: 60,
      left: 60,
    };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    // Background
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', theme.background);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scalePoint()
      .domain(categories)
      .range([0, innerW])
      .padding(0.15);

    const allValues = series.flatMap((s) => s.values);
    const yMax = d3.max(allValues) || 100;
    const yScale = d3.scaleLinear()
      .domain([0, yMax * 1.12])
      .range([innerH, 0]);

    // Grid
    if (showGrid) {
      const ticks = yScale.ticks(5);
      ticks.forEach((tick) => {
        const y = yScale(tick);
        g.append('line')
          .attr('x1', 0).attr('y1', y)
          .attr('x2', innerW).attr('y2', y)
          .attr('stroke', theme.grid)
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '2,3');
        g.append('text')
          .attr('x', -10).attr('y', y + 4)
          .attr('text-anchor', 'end')
          .attr('fill', theme.muted)
          .attr('font-size', '10px')
          .attr('font-family', 'Inter, Arial, sans-serif')
          .text(tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick);
      });
    }

    // Baseline
    g.append('line')
      .attr('x1', 0).attr('y1', innerH)
      .attr('x2', innerW).attr('y2', innerH)
      .attr('stroke', theme.grid)
      .attr('stroke-width', 1);

    // X labels
    categories.forEach((cat) => {
      g.append('text')
        .attr('x', xScale(cat) ?? 0)
        .attr('y', innerH + 24)
        .attr('text-anchor', 'middle')
        .attr('fill', theme.text)
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .attr('font-family', 'Inter, Arial, sans-serif')
        .text(cat);
    });

    // Line
    const line = d3.line<number>()
      .x((_, i) => xScale(categories[i]) ?? 0)
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    series.forEach((s, si) => {
      const color = s.color || theme.series[si % theme.series.length];

      // Path
      const path = g.append('path')
        .datum(s.values)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 2.5)
        .attr('stroke-linecap', 'round')
        .attr('stroke-linejoin', 'round')
        .attr('d', line);

      const totalLength = path.node()?.getTotalLength() || 0;
      path
        .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition().duration(800).delay(si * 120).ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Points + labels
      s.values.forEach((val, i) => {
        const cx = xScale(categories[i]) ?? 0;
        const cy = yScale(val);

        g.append('circle')
          .attr('cx', cx).attr('cy', cy).attr('r', 4.5)
          .attr('fill', '#fff')
          .attr('stroke', color)
          .attr('stroke-width', 2)
          .style('opacity', 0)
          .transition().delay(500 + si * 120).duration(300)
          .style('opacity', 1);

        g.append('text')
          .attr('x', cx).attr('y', cy - 10)
          .attr('text-anchor', 'middle')
          .attr('fill', color)
          .attr('font-size', '10px')
          .attr('font-weight', '700')
          .attr('font-family', 'Inter, Arial, sans-serif')
          .text(val)
          .style('opacity', 0)
          .transition().delay(500 + si * 120).duration(300)
          .style('opacity', 1);
      });
    });

    // Legend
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
        legendG.append('rect')
          .attr('x', lx).attr('y', ly - swatch / 2)
          .attr('width', swatch).attr('height', swatch)
          .attr('fill', color).attr('rx', 1.5);
        legendG.append('text')
          .attr('x', lx + swatch + 5).attr('y', ly + 3.5)
          .attr('fill', theme.text)
          .attr('font-size', '10.5px')
          .attr('font-weight', '500')
          .attr('font-family', 'Inter, Arial, sans-serif')
          .text(s.name);
        lx += widths[i] + gap;
      });
    }

    // Commentary text on the right side with proper word wrapping
    if (hasCommentary && commentaryWidth > 0) {
      const commentG = svg.append('g');
      const commentX = width + 20;
      const commentY = 80;
      const commentW = commentaryWidth - 40;
      const commentH = height - 120;

      // Background with clip path
      const clipId = 'commentary-clip';
      svg.append('defs')
        .append('clipPath')
        .attr('id', clipId)
        .append('rect')
        .attr('x', commentX - 10)
        .attr('y', commentY - 20)
        .attr('width', commentW + 20)
        .attr('height', commentH + 20);

      // Clipped group
      const clippedG = commentG.append('g')
        .attr('clip-path', `url(#${clipId})`);

      // Title (editable)
      clippedG.append('text')
        .attr('x', commentX)
        .attr('y', commentY)
        .attr('fill', theme.muted)
        .attr('font-size', '10px')
        .attr('font-weight', '700')
        .attr('font-family', 'Inter, Arial, sans-serif')
        .text(commentaryTitle);

      // Commentary text with proper word wrapping
      const lines = commentary.split('\\n');
      let lineY = commentY + 25;
      const lineHeight = commentaryFontSize + 6;
      const maxWidth = commentW - 10;

      lines.forEach((line) => {
        if (line.trim() === '') {
          lineY += lineHeight * 0.5;
          return;
        }

        // Parse Markdown bold (**text**)
        const parts = line.split(/(\*\*[^*]+\*\*)/);
        let currentLine = '';
        let currentX = commentX;

        parts.forEach((part) => {
          const isBold = part.startsWith('**') && part.endsWith('**');
          const text = isBold ? part.slice(2, -2) : part;

          // Process each character for word wrapping
          for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const testLine = currentLine + char;
            const testWidth = testLine.length * commentaryFontSize * (isBold ? 0.65 : 0.6);

            if (testWidth > maxWidth && currentLine.length > 0) {
              // Render current line
              clippedG.append('text')
                .attr('x', commentX)
                .attr('y', lineY)
                .attr('fill', theme.text)
                .attr('font-size', `${commentaryFontSize}px`)
                .attr('font-weight', isBold ? '700' : '400')
                .attr('font-family', 'Inter, Arial, sans-serif')
                .text(currentLine);

              currentLine = char;
              lineY += lineHeight;
            } else {
              currentLine = testLine;
            }
          }
        });

        // Render remaining text
        if (currentLine.length > 0) {
          clippedG.append('text')
            .attr('x', commentX)
            .attr('y', lineY)
            .attr('fill', theme.text)
            .attr('font-size', `${commentaryFontSize}px`)
            .attr('font-weight', '400')
            .attr('font-family', 'Inter, Arial, sans-serif')
            .text(currentLine);
          lineY += lineHeight;
        }
      });
    }
  }, [categories, series, theme, title, subtitle, commentaryTitle, commentary, commentaryFontSize, showGrid, showLegend, width, height]);

  const hasCommentary = commentary.length > 0;
  const commentaryWidth = hasCommentary ? 300 : 0;
  const totalWidth = width + commentaryWidth;

  return (
    <svg
      ref={svgRef}
      width={totalWidth}
      height={height}
      viewBox={`0 0 ${totalWidth} ${height}`}
      style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
    />
  );
}
