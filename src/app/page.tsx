'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import LineChart from '@/components/LineChart';
import BarChart from '@/components/BarChart';
import PieChart from '@/components/PieChart';
import StackedBarChart from '@/components/StackedBarChart';
import WaterfallChart from '@/components/WaterfallChart';
import BubbleChart from '@/components/BubbleChart';
import MekkoChart from '@/components/MekkoChart';
import { DataRow, ChartType, Theme, Series } from '@/types';
import { profileData, sampleData } from '@/lib/dataParser';
import { recommendChart, getChartTypeLabel } from '@/lib/chartRecommend';
import { themes } from '@/lib/themes';
import { defaultTheme } from '@/lib/themes';

type Step = 'landing' | 'upload' | 'chart' | 'theme' | 'export';

const steps: { id: Step; label: string; num: string }[] = [
  { id: 'upload', label: '上传数据', num: '01' },
  { id: 'chart', label: '选择图表', num: '02' },
  { id: 'theme', label: '选择主题', num: '03' },
  { id: 'export', label: '编辑导出', num: '04' },
];

const chartTypes: { id: ChartType; label: string; desc: string; icon: React.JSX.Element }[] = [
  { id: 'line', label: 'Line', desc: '趋势与时间序列',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><path d="M2 12L8 6L14 9L22 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="8" cy="6" r="1.5" fill="currentColor"/><circle cx="14" cy="9" r="1.5" fill="currentColor"/><circle cx="22" cy="3" r="1.5" fill="currentColor"/></svg> },
  { id: 'bar', label: 'Bar', desc: '分类对比',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><rect x="2" y="8" width="4" height="8" rx="1" fill="currentColor"/><rect x="8" y="4" width="4" height="12" rx="1" fill="currentColor"/><rect x="14" y="6" width="4" height="10" rx="1" fill="currentColor"/><rect x="20" y="2" width="4" height="14" rx="1" fill="currentColor"/></svg> },
  { id: 'pie', label: 'Pie', desc: '占比构成',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><circle cx="12" cy="8" r="7" stroke="currentColor" strokeWidth="2"/><path d="M12 8L12 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  { id: 'stacked', label: 'Stacked', desc: '堆叠对比',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><rect x="2" y="6" width="4" height="10" rx="1" fill="currentColor" opacity="0.3"/><rect x="2" y="2" width="4" height="4" rx="1" fill="currentColor"/><rect x="8" y="8" width="4" height="8" rx="1" fill="currentColor" opacity="0.3"/><rect x="8" y="3" width="4" height="5" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="12" rx="1" fill="currentColor" opacity="0.3"/><rect x="14" y="1" width="4" height="3" rx="1" fill="currentColor"/></svg> },
  { id: 'stacked100', label: '100% Stacked', desc: '百分比堆叠',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><rect x="2" y="2" width="4" height="14" rx="1" fill="currentColor" opacity="0.3"/><rect x="2" y="2" width="4" height="6" rx="1" fill="currentColor"/><rect x="8" y="2" width="4" height="14" rx="1" fill="currentColor" opacity="0.3"/><rect x="8" y="2" width="4" height="9" rx="1" fill="currentColor"/><rect x="14" y="2" width="4" height="14" rx="1" fill="currentColor" opacity="0.3"/><rect x="14" y="2" width="4" height="4" rx="1" fill="currentColor"/></svg> },
  { id: 'waterfall', label: 'Waterfall', desc: '差异分析',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><rect x="2" y="2" width="4" height="14" rx="1" fill="currentColor"/><rect x="8" y="4" width="4" height="6" rx="1" fill="currentColor" opacity="0.5"/><rect x="14" y="6" width="4" height="4" rx="1" fill="currentColor" opacity="0.5"/><rect x="20" y="3" width="4" height="13" rx="1" fill="currentColor"/></svg> },
  { id: 'bubble', label: 'Bubble', desc: '多维展示',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><circle cx="8" cy="10" r="4" fill="currentColor" opacity="0.3"/><circle cx="16" cy="6" r="3" fill="currentColor" opacity="0.5"/><circle cx="18" cy="12" r="2" fill="currentColor"/></svg> },
  { id: 'mekko', label: 'Mekko', desc: '市场结构',
    icon: <svg viewBox="0 0 24 16" fill="none" className="w-7 h-5"><rect x="2" y="2" width="8" height="14" rx="1" fill="currentColor" opacity="0.3"/><rect x="2" y="2" width="8" height="5" rx="1" fill="currentColor"/><rect x="12" y="2" width="5" height="14" rx="1" fill="currentColor" opacity="0.3"/><rect x="12" y="2" width="5" height="8" rx="1" fill="currentColor"/><rect x="19" y="2" width="4" height="14" rx="1" fill="currentColor" opacity="0.3"/><rect x="19" y="2" width="4" height="3" rx="1" fill="currentColor"/></svg> },
];

const howItWorks = [
  { step: '01', title: '上传数据', desc: '拖拽 CSV 文件，系统自动识别数据结构', icon: '📊' },
  { step: '02', title: 'AI 推荐', desc: '智能分析字段，推荐最佳图表类型', icon: '🤖' },
  { step: '03', title: '选择风格', desc: '一键切换 McKinsey / BCG / Bain 主题', icon: '🎨' },
  { step: '04', title: '导出使用', desc: '下载 SVG，直接插入 PPT 演示', icon: '🎯' },
];

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>('landing');
  const [data, setData] = useState<DataRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [chartType, setChartType] = useState<ChartType>('line');
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [copied, setCopied] = useState(false);
  const [commentaryTitle, setCommentaryTitle] = useState('ANALYST COMMENTARY');
  const [commentary, setCommentary] = useState('**核心洞察：** Brand A 在 2023-2025 年间实现了 80% 的收入增长，CAGR 达到 34.2%，显著领先于其他品牌。\n\n**市场趋势：** 整体市场规模从 400 增长至 600，年复合增长率 22.5%。Brand C 增速最快（93.8%），但基数较小。\n\n**建议：** 重点关注 Brand A 的增长驱动因素，同时评估 Brand C 的可扩展性。');
  const [commentaryFontSize, setCommentaryFontSize] = useState(12);
  const titleRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const stepIdx = steps.findIndex((s) => s.id === currentStep);

  const handleDataLoaded = (rows: DataRow[], name: string) => {
    setData(rows);
    setFileName(name);
    const profile = profileData(rows);
    const rec = recommendChart(profile);
    setChartType(rec.chartType);
    setTitle(name.replace(/\.[^.]+$/, ''));
    setSubtitle('Auto-generated from uploaded data');
    setCurrentStep('chart');
  };

  const chartData = useMemo(() => {
    if (data.length === 0) return null;
    const profile = profileData(data);
    const timeCol = profile.timeColumns[0];
    const textCols = profile.textColumns;
    const numCols = profile.numericColumns;
    if (textCols.length === 0 && !timeCol) return null;
    if (numCols.length === 0) return null;

    const categoryCol = timeCol || textCols[0];
    const seriesGrouper = textCols.find((c) => c.name !== categoryCol.name);
    const categories = [...new Set(data.map((r) => String(r[categoryCol.name])))];

    let series: Series[] = [];
    if (seriesGrouper && numCols.length >= 1) {
      const seriesNames = [...new Set(data.map((r) => String(r[seriesGrouper.name])))];
      series = seriesNames.map((name, idx) => ({
        name,
        values: categories.map((cat) => {
          const row = data.find((r) => String(r[categoryCol.name]) === cat && String(r[seriesGrouper.name]) === name);
          return row ? Number(row[numCols[0].name]) || 0 : 0;
        }),
        color: theme.series[idx % theme.series.length],
      }));
    } else {
      series = numCols.map((col, idx) => ({
        name: col.name,
        values: categories.map((cat) => {
          const row = data.find((r) => String(r[categoryCol.name]) === cat);
          return row ? Number(row[col.name]) || 0 : 0;
        }),
        color: theme.series[idx % theme.series.length],
      }));
    }
    return { categories, series };
  }, [data, theme]);

  const recommendation = useMemo(() => {
    if (!chartData) return null;
    return recommendChart(profileData(data));
  }, [data, chartData]);

  const handleDownloadSvg = () => {
    const svgEl = document.querySelector('.chart-canvas svg');
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_') || 'chart'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySvg = async () => {
    const svgEl = document.querySelector('.chart-canvas svg');
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    await navigator.clipboard.writeText(svgData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTitleInput = () => { if (titleRef.current) setTitle(titleRef.current.innerText); };

  const renderChart = (w: number, h: number, chartTheme: Theme) => {
    if (!chartData) return null;
    const props = { categories: chartData.categories, series: chartData.series, theme: chartTheme, width: w, height: h };
    switch (chartType) {
      case 'line': return <LineChart {...props} title="" subtitle="" commentaryTitle={commentaryTitle} commentary={commentary} commentaryFontSize={commentaryFontSize} />;
      case 'bar': return <BarChart {...props} />;
      case 'pie': return <PieChart categories={chartData.categories} series={chartData.series} theme={chartTheme} width={w} height={h} />;
      case 'stacked': return <StackedBarChart {...props} />;
      case 'stacked100': return <StackedBarChart {...props} normalized={true} />;
      case 'waterfall': return <WaterfallChart {...props} />;
      case 'bubble': return <BubbleChart {...props} />;
      case 'mekko': return <MekkoChart {...props} />;
      default: return <LineChart {...props} title="" subtitle="" />;
    }
  };
  const handleSubtitleInput = () => { if (subtitleRef.current) setSubtitle(subtitleRef.current.innerText); };

  const handleFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'csv') { alert('Currently only CSV is supported.'); return; }
    const { parseCSV } = await import('@/lib/dataParser');
    const text = await file.text();
    const rows = parseCSV(text);
    if (rows.length > 0) handleDataLoaded(rows, file.name);
  };

  const handleFileClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) handleFile(file);
    };
    input.click();
  };

  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const onDragOver = (e: DragEvent) => { e.preventDefault(); el.style.borderColor = '#6366F1'; el.style.background = '#EEF2FF'; };
    const onDragLeave = () => { el.style.borderColor = '#D1D5DB'; el.style.background = '#FFFFFF'; };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      el.style.borderColor = '#D1D5DB';
      el.style.background = '#FFFFFF';
      const file = e.dataTransfer?.files[0];
      if (file) handleFile(file);
    };
    el.addEventListener('dragover', onDragOver);
    el.addEventListener('dragleave', onDragLeave);
    el.addEventListener('drop', onDrop);
    return () => { el.removeEventListener('dragover', onDragOver); el.removeEventListener('dragleave', onDragLeave); el.removeEventListener('drop', onDrop); };
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FAFBFC' }}>
      {/* Header - Larger */}
      <header className="flex items-center justify-between" style={{ padding: '16px 40px', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #F0F0F0' }}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}>
            <span className="text-white text-[16px] font-black font-heading">C</span>
          </div>
          <span className="text-[26px] font-bold font-heading tracking-tight" style={{ color: '#1D1D1F' }}>
            Consult<span style={{ color: '#6366F1' }}>Chart</span>
          </span>
        </div>

        {currentStep !== 'landing' && (
          <nav className="flex items-center" style={{ gap: '16px' }}>
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <button
                  onClick={() => {
                    if (s.id === 'upload') setCurrentStep('upload');
                    if (s.id === 'chart' && data.length > 0) setCurrentStep('chart');
                    if (s.id === 'theme' && data.length > 0) setCurrentStep('theme');
                    if (s.id === 'export' && data.length > 0) setCurrentStep('export');
                  }}
                  className="flex items-center gap-4 rounded-full transition-all duration-200 whitespace-nowrap"
                  style={{
                    padding: '12px 32px',
                    background: currentStep === s.id ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)' : 'linear-gradient(135deg, #F1F5F9, #E2E8F0)',
                    color: currentStep === s.id ? '#FFFFFF' : '#64748B',
                    fontSize: '15px',
                    fontWeight: currentStep === s.id ? '600' : '500',
                    border: 'none',
                    whiteSpace: 'nowrap',
                    minWidth: '120px',
                    justifyContent: 'center',
                  }}
                >
                  <span className="text-[12px] font-bold font-heading opacity-50" style={{ letterSpacing: '0.05em' }}>{s.num}</span>
                  <span>{s.label}</span>
                </button>
                {i < steps.length - 1 && (
                  <div className="w-12 h-px" style={{ background: stepIdx > i ? '#6366F1' : '#E5E5EA' }} />
                )}
              </div>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4">
          {data.length > 0 && currentStep !== 'landing' && (
            <span className="text-[15px] font-medium" style={{ color: '#86868B' }}>
              {data.length} rows
            </span>
          )}
          {currentStep === 'export' && (
            <>
              <button
                onClick={handleCopySvg}
                className="flex items-center gap-2 px-7 py-3.5 rounded-full text-[15px] font-medium transition-all"
                style={{ border: '1px solid #D1D5DB', background: '#FFFFFF', color: '#1D1D1F' }}
              >
                {copied ? '✓ 已复制' : '复制 SVG'}
              </button>
              <button
                onClick={handleDownloadSvg}
                className="flex items-center gap-2 px-8 py-3.5 rounded-full text-[15px] font-semibold transition-all"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', color: '#FFF' }}
              >
                <svg style={{width:'16px',height:'16px',flexShrink:0}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                下载 SVG
              </button>
            </>
          )}
        </div>
      </header>

      {/* Step Content */}
      <main className="flex-1 flex items-center justify-center" style={{ padding: '40px 60px' }}>
        {/* Landing Page */}
        {currentStep === 'landing' && (
          <div className="w-full max-w-6xl chart-canvas">
            {/* Hero */}
            <div className="text-center" style={{ marginBottom: '80px' }}>
              <div style={{ display: 'inline-block', padding: '8px 20px', borderRadius: '100px', background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)', marginBottom: '24px' }}>
                <span className="font-heading" style={{ fontSize: '13px', fontWeight: '600', color: '#6366F1' }}>为咨询顾问打造</span>
              </div>
              <h1 className="font-heading" style={{ fontSize: '64px', fontWeight: '700', color: '#1D1D1F', lineHeight: '1.05', marginBottom: '24px', letterSpacing: '-0.03em' }}>
                30 秒生成<br />咨询级图表
              </h1>
              <p style={{ fontSize: '20px', color: '#86868B', maxWidth: '480px', margin: '0 auto', lineHeight: '1.6' }}>
                上传数据，AI 推荐最佳图表，一键应用 McKinsey / BCG / Bain 主题。
              </p>
              <div style={{ marginTop: '40px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <button
                  onClick={() => setCurrentStep('upload')}
                  className="font-heading"
                  style={{
                    padding: '18px 40px',
                    borderRadius: '14px',
                    fontSize: '17px',
                    fontWeight: '600',
                    border: 'none',
                    background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                  }}
                >
                  开始使用 →
                </button>
                <button
                  onClick={() => {
                    setData(sampleData);
                    setFileName('Sample: Brand Revenue Trends');
                    setTitle('Brand Revenue Growth Trends 2023-2025');
                    setSubtitle('Revenue and market share evolution across four major brands');
                    setCurrentStep('chart');
                  }}
                  className="font-heading"
                  style={{
                    padding: '18px 40px',
                    borderRadius: '14px',
                    fontSize: '17px',
                    fontWeight: '500',
                    border: '1px solid #D1D5DB',
                    background: '#FFFFFF',
                    color: '#1D1D1F',
                    cursor: 'pointer',
                  }}
                >
                  体验示例
                </button>
              </div>
            </div>

            {/* How It Works */}
            <div style={{ marginBottom: '80px' }}>
              <div className="text-center" style={{ marginBottom: '48px' }}>
                <h2 className="font-heading" style={{ fontSize: '36px', fontWeight: '700', color: '#1D1D1F', marginBottom: '12px' }}>
                  四步完成
                </h2>
                <p style={{ fontSize: '17px', color: '#86868B' }}>
                  从数据到专业图表，只需几秒
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
                {howItWorks.map((item, i) => (
                  <div key={i} className="card-hover" style={{ background: '#FFFFFF', borderRadius: '20px', padding: '40px 32px', textAlign: 'center', border: '1px solid #F0F0F0' }}>
                    <div style={{ fontSize: '40px', marginBottom: '20px' }}>{item.icon}</div>
                    <div className="font-heading" style={{ fontSize: '12px', fontWeight: '700', color: '#6366F1', marginBottom: '8px', letterSpacing: '0.1em' }}>{item.step}</div>
                    <div className="font-heading" style={{ fontSize: '18px', fontWeight: '600', color: '#1D1D1F', marginBottom: '10px' }}>{item.title}</div>
                    <div style={{ fontSize: '14px', color: '#86868B', lineHeight: '1.5' }}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Chart */}
            <div style={{ background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', border: '1px solid #F0F0F0', padding: '48px' }}>
              <div className="text-center" style={{ marginBottom: '32px' }}>
                <h2 className="font-heading" style={{ fontSize: '28px', fontWeight: '700', color: '#1D1D1F', marginBottom: '8px' }}>
                  专业级输出
                </h2>
                <p style={{ fontSize: '15px', color: '#86868B' }}>
                  矢量 SVG 格式，缩放不失真，可直接插入 PowerPoint
                </p>
              </div>
              <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                <LineChart
                  categories={['2023', '2024', '2025']}
                  series={[
                    { name: 'Brand A', values: [100, 135, 180], color: '#3B82F6' },
                    { name: 'Brand B', values: [120, 128, 140], color: '#6366F1' },
                    { name: 'Brand C', values: [80, 110, 155], color: '#8B5CF6' },
                  ]}
                  theme={{ ...defaultTheme, background: '#FFFFFF', grid: '#F5F5F7', text: '#1D1D1F', muted: '#86868B' }}
                  title="Brand Revenue Growth"
                  subtitle="Revenue evolution across major brands"
                  width={680} height={380}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Upload */}
        {currentStep === 'upload' && (
          <div className="w-full max-w-2xl chart-canvas">
            <div className="text-center" style={{ marginBottom: '48px' }}>
              <h2 className="font-heading" style={{ fontSize: '40px', fontWeight: '700', color: '#1D1D1F', marginBottom: '16px' }}>
                上传数据
              </h2>
              <p style={{ fontSize: '17px', color: '#86868B' }}>
                拖拽 CSV 文件，系统自动识别数据结构并推荐最佳图表。
              </p>
            </div>

            <div
              ref={dropRef}
              onClick={handleFileClick}
              className="cursor-pointer transition-all duration-300"
              style={{
                background: '#FFFFFF',
                border: '2px solid #D1D5DB',
                borderRadius: '24px',
                padding: '72px 40px',
                textAlign: 'center',
                maxWidth: '520px',
                margin: '0 auto 40px',
              }}
            >
              <div style={{ width: '80px', height: '80px', margin: '0 auto 28px', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)' }}>
                <svg style={{ width: '40px', height: '40px', color: '#6366F1' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <p className="font-heading" style={{ fontSize: '20px', fontWeight: '600', color: '#1D1D1F', marginBottom: '8px' }}>
                拖拽 CSV 文件到此处
              </p>
              <p style={{ fontSize: '15px', color: '#86868B' }}>
                或点击浏览文件
              </p>
            </div>

            <div className="text-center">
              <button
                onClick={() => {
                  setData(sampleData);
                  setFileName('Sample: Brand Revenue Trends');
                  setTitle('Brand Revenue Growth Trends 2023-2025');
                  setSubtitle('Revenue and market share evolution across four major brands');
                  setCurrentStep('chart');
                }}
                className="font-heading"
                style={{ fontSize: '16px', fontWeight: '500', color: '#6366F1', background: 'none', border: 'none', cursor: 'pointer', padding: '12px 24px' }}
              >
                或使用示例数据体验 →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Choose Chart */}
        {currentStep === 'chart' && (
          <div className="w-full max-w-6xl chart-canvas" style={{ display: 'flex', gap: '40px' }}>
            <div className="flex-1" style={{ background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', border: '1px solid #F0F0F0' }}>
              <div style={{ padding: '40px 48px 16px' }}>
                <div className="font-heading" style={{ fontSize: '28px', fontWeight: '700', color: '#1D1D1F' }}>{title}</div>
                <div style={{ fontSize: '15px', marginTop: '8px', color: '#86868B' }}>{subtitle}</div>
              </div>
              <div style={{ padding: '0 24px 24px' }}>
                {chartData && renderChart(680, 420, { ...theme, background: '#FFFFFF', grid: '#F5F5F7', text: '#1D1D1F', muted: '#86868B' })}
              </div>

              {/* Edit Title & Legend */}
              <div style={{ padding: '24px 32px', borderTop: '1px solid #F0F0F0', background: '#FAFBFC' }}>
                <div className="font-heading" style={{ fontSize: '14px', fontWeight: '600', color: '#86868B', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>编辑图表</div>
                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                  {/* Title */}
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '13px', color: '#6B7280', marginBottom: '6px', display: 'block', fontWeight: '500' }}>图表标题</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E5E7EB', fontSize: '15px', color: '#1D1D1F', background: '#FFFFFF', outline: 'none' }}
                    />
                  </div>

                  {/* Legend */}
                  {chartData && chartData.series.length > 0 && (
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '13px', color: '#6B7280', marginBottom: '6px', display: 'block', fontWeight: '500' }}>图例名称</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {chartData.series.map((s, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', borderRadius: '8px', background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: s.color || theme.series[i % theme.series.length], flexShrink: 0 }} />
                            <input
                              type="text"
                              value={s.name}
                              onChange={(e) => {
                                const newData = [...data];
                                const seriesField = profileData(data).textColumns.find(c => c.name !== profileData(data).timeColumns[0]?.name)?.name;
                                if (seriesField) {
                                  newData.forEach((row) => {
                                    if (String(row[seriesField]) === s.name) {
                                      row[seriesField] = e.target.value;
                                    }
                                  });
                                  setData(newData);
                                }
                              }}
                              style={{ width: '100px', padding: '4px 8px', borderRadius: '6px', border: 'none', fontSize: '13px', color: '#1D1D1F', background: 'transparent', outline: 'none' }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Commentary Editing */}
                <div style={{ marginTop: '16px', padding: '16px', borderRadius: '10px', background: '#F9FAFB', border: '1px solid #F0F0F0' }}>
                  <div className="font-heading" style={{ fontSize: '12px', fontWeight: '600', color: '#86868B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>编辑评述</div>
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px', display: 'block', fontWeight: '500' }}>评述标题</label>
                    <input
                      type="text"
                      value={commentaryTitle}
                      onChange={(e) => setCommentaryTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '13px', color: '#1D1D1F', background: '#FFFFFF', outline: 'none' }}
                    />
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px', display: 'block', fontWeight: '500' }}>评述内容（支持 Markdown 加粗）</label>
                    <textarea
                      value={commentary}
                      onChange={(e) => setCommentary(e.target.value)}
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E5E7EB', fontSize: '14px', color: '#1D1D1F', background: '#FFFFFF', outline: 'none', resize: 'vertical', minHeight: '100px', lineHeight: '1.6' }}
                    />
                  </div>
                  <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '12px', color: '#6B7280', fontWeight: '500' }}>字体大小</label>
                    <select
                      value={commentaryFontSize}
                      onChange={(e) => setCommentaryFontSize(Number(e.target.value))}
                      style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #E5E7EB', fontSize: '12px', color: '#1D1D1F', background: '#FFFFFF', outline: 'none' }}
                    >
                      <option value={10}>10px</option>
                      <option value={11}>11px</option>
                      <option value={12}>12px</option>
                      <option value={13}>13px</option>
                      <option value={14}>14px</option>
                      <option value={15}>15px</option>
                      <option value={16}>16px</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ width: '340px', flexShrink: 0 }}>
              <div style={{ marginBottom: '20px' }}>
                <span className="font-heading" style={{ fontSize: '14px', fontWeight: '600', color: '#86868B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  选择图表类型
                </span>
              </div>

              {recommendation && (
                <div style={{ padding: '20px', borderRadius: '16px', marginBottom: '20px', background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)', border: '1px solid #C7D2FE' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#6366F1' }} />
                    <span className="font-heading" style={{ fontSize: '11px', fontWeight: '700', color: '#6366F1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI 推荐</span>
                  </div>
                  <div className="font-heading" style={{ fontSize: '18px', fontWeight: '600', color: '#1D1D1F' }}>
                    {getChartTypeLabel(recommendation.chartType)}
                  </div>
                  <div style={{ fontSize: '13px', marginTop: '6px', color: '#6B7280' }}>{recommendation.reason}</div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {chartTypes.map((ct) => (
                  <button
                    key={ct.id}
                    onClick={() => setChartType(ct.id)}
                    className="card-hover"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '16px 20px',
                      borderRadius: '16px',
                      textAlign: 'left',
                      border: 'none',
                      cursor: 'pointer',
                      background: chartType === ct.id ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)' : '#FFFFFF',
                      color: chartType === ct.id ? '#FFFFFF' : '#1D1D1F',
                      boxShadow: chartType === ct.id ? '0 4px 12px rgba(99,102,241,0.3)' : '0 1px 3px rgba(0,0,0,0.06)',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ color: chartType === ct.id ? '#FFFFFF' : '#86868B' }}>{ct.icon}</div>
                    <div className="flex-1">
                      <div className="font-heading" style={{ fontSize: '15px', fontWeight: '600' }}>{ct.label}</div>
                      <div style={{ fontSize: '12px', color: chartType === ct.id ? 'rgba(255,255,255,0.7)' : '#86868B' }}>{ct.desc}</div>
                    </div>
                    {chartType === ct.id && (
                      <svg style={{ width: '18px', height: '18px', color: '#FFFFFF' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>

              {/* Commentary Display */}
              <div style={{ marginTop: '20px', padding: '16px', borderRadius: '12px', background: '#F9FAFB', border: '1px solid #F0F0F0' }}>
                <div className="font-heading" style={{ fontSize: '11px', fontWeight: '600', color: '#86868B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>分析师评述</div>
                <div style={{ fontSize: '13px', color: '#4B5563', lineHeight: '1.7' }}>
                  {commentary}
                </div>
              </div>

              <button
                onClick={() => setCurrentStep('theme')}
                className="font-heading"
                style={{
                  width: '100%',
                  marginTop: '16px',
                  padding: '18px 0',
                  borderRadius: '16px',
                  fontSize: '16px',
                  fontWeight: '600',
                  border: 'none',
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                  color: '#FFFFFF',
                }}
              >
                继续 →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Pick Theme */}
        {currentStep === 'theme' && (
          <div className="w-full max-w-6xl chart-canvas" style={{ display: 'flex', gap: '40px' }}>
            <div className="flex-1" style={{ background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', border: '1px solid #F0F0F0' }}>
              <div style={{ padding: '40px 48px 16px' }}>
                <div className="font-heading" style={{ fontSize: '28px', fontWeight: '700', color: '#1D1D1F' }}>{title}</div>
                <div style={{ fontSize: '15px', marginTop: '8px', color: '#86868B' }}>{subtitle}</div>
              </div>
              <div style={{ padding: '0 24px 24px' }}>
                {chartData && renderChart(680, 420, { ...theme, background: '#FFFFFF', grid: '#F5F5F7', text: '#1D1D1F', muted: '#86868B' })}
              </div>
            </div>

            <div style={{ width: '340px', flexShrink: 0 }}>
              <div style={{ marginBottom: '20px' }}>
                <span className="font-heading" style={{ fontSize: '14px', fontWeight: '600', color: '#86868B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  咨询公司风格
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t)}
                    className="card-hover"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '18px 20px',
                      borderRadius: '16px',
                      textAlign: 'left',
                      border: 'none',
                      cursor: 'pointer',
                      background: theme.id === t.id ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)' : '#FFFFFF',
                      color: theme.id === t.id ? '#FFFFFF' : '#1D1D1F',
                      boxShadow: theme.id === t.id ? '0 4px 12px rgba(99,102,241,0.3)' : '0 1px 3px rgba(0,0,0,0.06)',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                      {t.series.slice(0, 5).map((c, i) => (
                        <div key={i} style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: c, border: '1px solid rgba(0,0,0,0.05)' }} />
                      ))}
                    </div>
                    <div className="flex-1">
                      <div className="font-heading" style={{ fontSize: '15px', fontWeight: '600' }}>{t.name}</div>
                      {t.firm && <div style={{ fontSize: '12px', color: theme.id === t.id ? 'rgba(255,255,255,0.7)' : '#86868B' }}>{t.firm}</div>}
                    </div>
                    {theme.id === t.id && (
                      <svg style={{ width: '18px', height: '18px', color: '#FFFFFF', flexShrink: 0 }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>

              {/* Theme Commentary */}
              <div style={{ marginTop: '20px', padding: '16px', borderRadius: '12px', background: '#F9FAFB', border: '1px solid #F0F0F0' }}>
                <div className="font-heading" style={{ fontSize: '11px', fontWeight: '600', color: '#86868B', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>配色建议</div>
                <div style={{ fontSize: '12px', color: '#4B5563', lineHeight: '1.6' }}>
                  <p style={{ marginBottom: '8px' }}>
                    <strong>客户场景：</strong>若客户为金融机构，建议使用 McKinsey 或 BCG 主题，体现专业性和权威感。
                  </p>
                  <p style={{ marginBottom: '8px' }}>
                    <strong>内部汇报：</strong>Bain 主题的红色系更醒目，适合需要强调关键数据的场景。
                  </p>
                  <p>
                    <strong>自定义：</strong>可根据客户品牌色调整，确保与整体 PPT 风格一致。
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button
                  onClick={() => setCurrentStep('chart')}
                  className="font-heading"
                  style={{ flex: 1, padding: '16px 0', borderRadius: '14px', fontSize: '15px', fontWeight: '500', border: '1px solid #D1D5DB', background: '#FFFFFF', color: '#1D1D1F', cursor: 'pointer' }}
                >
                  ← 返回
                </button>
                <button
                  onClick={() => setCurrentStep('export')}
                  className="font-heading"
                  style={{ flex: 1, padding: '16px 0', borderRadius: '14px', fontSize: '15px', fontWeight: '600', border: 'none', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', color: '#FFFFFF', cursor: 'pointer' }}
                >
                  继续 →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Edit & Export */}
        {currentStep === 'export' && (
          <div className="w-full max-w-[1080px] chart-canvas">
            <div style={{ background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', border: '1px solid #F0F0F0' }}>
              <div style={{ padding: '48px 56px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <svg style={{ width: '12px', height: '12px', color: '#86868B', flexShrink: 0 }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  <span style={{ fontSize: '11px', color: '#86868B' }}>点击标题编辑</span>
                </div>
                <div
                  ref={titleRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleTitleInput}
                  className="font-heading"
                  style={{ fontSize: '32px', fontWeight: '700', color: '#1D1D1F', outline: 'none', cursor: 'text', lineHeight: '1.2' }}
                  spellCheck={false}
                >
                  {title}
                </div>
                <div
                  ref={subtitleRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleSubtitleInput}
                  style={{ fontSize: '16px', marginTop: '10px', color: '#86868B', outline: 'none', cursor: 'text' }}
                  spellCheck={false}
                >
                  {subtitle}
                </div>
              </div>
              <div style={{ padding: '0 32px 32px' }}>
                {chartData && renderChart(1000, 520, { ...theme, background: '#FFFFFF', grid: '#F5F5F7', text: '#1D1D1F', muted: '#86868B' })}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '32px' }}>
              <button
                onClick={() => setCurrentStep('theme')}
                className="font-heading card-hover"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px 28px', borderRadius: '14px', fontSize: '15px', fontWeight: '500', border: '1px solid #D1D5DB', background: '#FFFFFF', color: '#1D1D1F', cursor: 'pointer' }}
              >
                <svg style={{ width: '16px', height: '16px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                更换主题
              </button>
              <span style={{ fontSize: '14px', color: '#86868B' }}>SVG 可直接插入 PPT · 1280×720</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
