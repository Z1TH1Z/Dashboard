import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronRight, Moon, MoreVertical, Sun } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import dashboardData from './data.json';
import './index.css';

const formatCompactNumber = (number) => {
  if (number < 1e3) return number;
  if (number >= 1e3 && number < 1e6) return +(number / 1e3).toFixed(1) + "K";
  if (number >= 1e6 && number < 1e9) return +(number / 1e6).toFixed(1) + "M";
  if (number >= 1e9 && number < 1e12) return +(number / 1e9).toFixed(1) + "B";
  if (number >= 1e12) return +(number / 1e12).toFixed(1) + "T";
};

const CARD_COLORS = {
  blue: '#4da3ff',
  green: '#5e9f4d',
  purple: '#9796f0',
  orange: '#f3a447',
  slate: '#5f7f95',
};

const trimLabel = (value, max = 14) => {
  if (!value) return '';
  return value.length > max ? `${value.slice(0, max)}...` : value;
};

const useAnimatedNumber = (targetValue, duration = 1100) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frameId;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(targetValue * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetValue, duration]);

  return value;
};

const PanelHeader = ({ title }) => (
  <div className="panel-header">
    <h3>{title}</h3>
    <button className="panel-action" aria-label={`More options for ${title}`}>
      <MoreVertical size={16} />
    </button>
  </div>
);

const ChartSkeleton = ({ bars = 9 }) => (
  <div className="chart-skeleton" aria-hidden="true">
    <div className="skeleton-grid" />
    <div className="skeleton-bars">
      {Array.from({ length: bars }).map((_, index) => (
        <span key={`bar-${index}`} style={{ height: `${35 + (index % 5) * 12}px` }} />
      ))}
    </div>
  </div>
);

const App = () => {
  const [theme, setTheme] = useState('light');
  const [chartsReady, setChartsReady] = useState(false);

  const {
    overview,
    topSubscribers = [],
    topViews = [],
    categoryDistribution = [],
    channels = [],
  } = dashboardData;

  const sourceRows = channels.length ? channels : topSubscribers;

  useEffect(() => {
    const timer = setTimeout(() => setChartsReady(true), 900);
    return () => clearTimeout(timer);
  }, []);

  const totalChannelsAnimated = useAnimatedNumber(overview?.totalChannels || 0, 900);
  const totalSubscribersAnimated = useAnimatedNumber(overview?.totalSubscribers || 0, 1200);
  const totalViewsAnimated = useAnimatedNumber(overview?.totalViews || 0, 1300);
  const avgUploadsAnimated = useAnimatedNumber(overview?.avgUploads || 0, 1000);

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const channelLookup = new Map();
  sourceRows.forEach((row) => {
    const key = row.channel || row.name;
    if (key) channelLookup.set(key, row);
  });

  const watchTimeData = topSubscribers.slice(0, 8).map((item) => {
    const details = channelLookup.get(item.name) || {};
    return {
      label: trimLabel(item.name, 12),
      subscribersM: Number((item.subscribers / 1000000).toFixed(1)),
      viewsB: Number((item.views / 1000000000).toFixed(1)),
      uploadsK: Number((((details.uploads || 0) / 1000)).toFixed(1)),
      viewsPerSub: Number((details.views_per_subscriber || 0).toFixed(1)),
    };
  });

  let playbackData = [];
  if (channels.length) {
    const byCountry = new Map();
    channels.forEach((row) => {
      const country = row.country || 'Other';
      const current = byCountry.get(country) || { total: 0, top: 0 };
      const subs = row.subscribers || 0;
      current.total += subs;
      if (subs > current.top) current.top = subs;
      byCountry.set(country, current);
    });

    playbackData = [...byCountry.entries()]
      .map(([country, vals]) => ({
        label: trimLabel(country, 13),
        topChannelSubsB: Number((vals.top / 1000000000).toFixed(2)),
        remainingSubsB: Number(((vals.total - vals.top) / 1000000000).toFixed(2)),
      }))
      .sort((a, b) => (b.topChannelSubsB + b.remainingSubsB) - (a.topChannelSubsB + a.remainingSubsB))
      .slice(0, 9);
  }

  let averagePercentData = [];
  if (categoryDistribution.length) {
    const maxViews = Math.max(...categoryDistribution.map((item) => item.views || 0), 1);
    averagePercentData = categoryDistribution.slice(0, 8).map((item) => ({
      name: item.name,
      percentage: Number((((item.views || 0) / maxViews) * 100).toFixed(1)),
    }));
  }

  const tableRows = topSubscribers.slice(0, 8).map((item) => {
    const details = channelLookup.get(item.name) || {};
    return {
      title: item.name,
      efficiency: Number((details.views_per_subscriber || 0).toFixed(2)),
    };
  });

  const viewsTrend = topViews.slice(0, 10).map((row) => ({
    label: trimLabel(row.name, 13),
    viewsB: Number((row.views / 1000000000).toFixed(1)),
  }));

  const topCategoryShare = (!categoryDistribution.length || !overview?.totalViews)
    ? 0
    : Number((((categoryDistribution[0]?.views || 0) / overview.totalViews) * 100).toFixed(1));

  return (
    <div className={`dash-shell ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      <div className="dash-container">
        <header className="dash-top fade-up" style={{ '--d': '0ms' }}>
          <div>
            <p className="dash-eyebrow">Global YouTube Analytics</p>
            <h1 className="dash-title">Performance Dashboard</h1>
          </div>
          <div className="header-actions">
            <button
              className="theme-toggle"
              type="button"
              onClick={handleThemeToggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button className="dash-cta" type="button">Export Report</button>
          </div>
        </header>

        <div className="date-range-chip">
          <span className="live-dot" aria-hidden="true" />
          <CalendarDays size={14} />
          <span>Dataset Year 2023</span>
          <ChevronRight size={14} />
          <span>{overview?.totalChannels || 0} Channels</span>
        </div>

        <div className="kpi-strip fade-up" style={{ '--d': '80ms' }}>
          <div className="kpi-item">
            <span>Total Channels</span>
            <strong>{totalChannelsAnimated}</strong>
          </div>
          <div className="kpi-item">
            <span>Gross Subscribers</span>
            <strong>{formatCompactNumber(totalSubscribersAnimated)}</strong>
          </div>
          <div className="kpi-item">
            <span>Total Views</span>
            <strong>{formatCompactNumber(totalViewsAnimated)}</strong>
          </div>
          <div className="kpi-item">
            <span>Avg Uploads</span>
            <strong>{avgUploadsAnimated}</strong>
          </div>
        </div>

        <div className="dashboard-grid">
          <section className="panel panel-wide fade-up" style={{ '--d': '140ms' }}>
            <PanelHeader title="Channel Performance Mix" />
            {chartsReady ? (
              <ResponsiveContainer width="100%" height={255}>
                <BarChart data={watchTimeData} margin={{ top: 16, right: 10, left: 0, bottom: 8 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)' }} />
                  <Bar dataKey="subscribersM" fill={CARD_COLORS.blue} barSize={7} radius={[4, 4, 0, 0]} animationDuration={900} />
                  <Bar dataKey="viewsB" fill={CARD_COLORS.orange} barSize={7} radius={[4, 4, 0, 0]} animationDuration={1100} />
                  <Bar dataKey="uploadsK" fill={CARD_COLORS.green} barSize={7} radius={[4, 4, 0, 0]} animationDuration={1250} />
                  <Bar dataKey="viewsPerSub" fill={CARD_COLORS.slate} barSize={7} radius={[4, 4, 0, 0]} animationDuration={1400} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartSkeleton bars={10} />
            )}
            <div className="panel-legend">
              <span><i style={{ backgroundColor: CARD_COLORS.blue }} />Subscribers (M)</span>
              <span><i style={{ backgroundColor: CARD_COLORS.orange }} />Video Views (B)</span>
              <span><i style={{ backgroundColor: CARD_COLORS.green }} />Uploads (K)</span>
              <span><i style={{ backgroundColor: CARD_COLORS.slate }} />Views per Subscriber</span>
            </div>
          </section>

          <section className="panel panel-wide fade-up" style={{ '--d': '190ms' }}>
            <PanelHeader title="Country Subscriber Composition" />
            {chartsReady ? (
              <ResponsiveContainer width="100%" height={255}>
                <BarChart data={playbackData} margin={{ top: 16, right: 10, left: 0, bottom: 8 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)' }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: 'var(--muted-text)' }} />
                  <Bar stackId="a" name="Top Channel Subs (B)" dataKey="topChannelSubsB" fill={CARD_COLORS.blue} radius={[4, 4, 0, 0]} animationDuration={900} />
                  <Bar stackId="a" name="Remaining Subs (B)" dataKey="remainingSubsB" fill={CARD_COLORS.green} radius={[4, 4, 0, 0]} animationDuration={1200} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartSkeleton bars={10} />
            )}
          </section>

          <section className="panel fade-up" style={{ '--d': '240ms' }}>
            <PanelHeader title="Average Percentage Viewed" />
            {chartsReady ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={averagePercentData} margin={{ top: 12, right: 4, left: 0, bottom: 12 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--axis-text)', fontSize: 9 }}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    angle={-35}
                    textAnchor="end"
                    height={58}
                  />
                  <YAxis tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)' }} />
                  <Bar dataKey="percentage" fill={CARD_COLORS.green} radius={[4, 4, 0, 0]} barSize={20} animationDuration={1000} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartSkeleton bars={8} />
            )}
          </section>

          <section className="panel panel-table fade-up" style={{ '--d': '280ms' }}>
            <PanelHeader title="Channel Efficiency" />
            <div className="table-wrap">
              <div className="table-row table-head">
                <span>Title</span>
                <span>Views per Subscriber</span>
              </div>
              {chartsReady
                ? tableRows.map((row) => (
                  <div className="table-row" key={row.title}>
                    <span title={row.title}>{row.title}</span>
                    <span>{row.efficiency.toLocaleString()}</span>
                  </div>
                ))
                : Array.from({ length: 7 }).map((_, index) => (
                  <div className="table-row skeleton-row" key={`skeleton-row-${index}`}>
                    <span className="skeleton-line" />
                    <span className="skeleton-line short" />
                  </div>
                ))}
            </div>
          </section>

          <section className="panel fade-up" style={{ '--d': '320ms' }}>
            <PanelHeader title="Top Channels by Views" />
            {chartsReady ? (
              <ResponsiveContainer width="100%" height={235}>
                <LineChart data={viewsTrend} margin={{ top: 16, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: 'var(--axis-text)', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border)' }} />
                  <Line
                    type="monotone"
                    dataKey="viewsB"
                    stroke="#2b718f"
                    strokeWidth={2}
                    dot={{ r: 3, strokeWidth: 0, fill: '#2b718f' }}
                    activeDot={{ r: 4 }}
                    animationDuration={1300}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <ChartSkeleton bars={9} />
            )}
            <p className="panel-footnote">Top category share: {topCategoryShare}% of total platform views</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default App;

