import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Clock,
  Download,
  Eye,
  Flame,
  Globe,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  TrendingUp,
} from 'lucide-react';
import AuthorBadge from './AuthorBadge';
import LivePresenceBadge from './LivePresenceBadge';
import { formatVisits } from '../utils/visits.js';

function getArgentinaDateKey(offsetDays = 0) {
  const now = new Date();
  const argMs = now.getTime() - 3 * 60 * 60 * 1000 - offsetDays * 24 * 60 * 60 * 1000;
  const d = new Date(argMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatShortDate(dateKey) {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

function formatRelativeTime(isoString) {
  try {
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
    if (diffSec < 60) return `hace ${diffSec}s`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `hace ${diffMin}m`;
    const diffHrs = Math.floor(diffMin / 60);
    if (diffHrs < 24) return `hace ${diffHrs}h`;
    const diffDays = Math.floor(diffHrs / 24);
    return `hace ${diffDays}d`;
  } catch {
    return '';
  }
}

function buildDemoStats(subjects) {
  const daily = {};
  const basePattern = [18, 24, 31, 27, 45, 62, 54, 39, 48, 71, 86, 64, 52, 78];
  let total = 0;
  for (let i = 13; i >= 0; i -= 1) {
    const key = getArgentinaDateKey(i);
    const t = basePattern[13 - i] || 30;
    const g = Math.round(t * 1.35);
    daily[key] = { total: t, guides: g };
    total += t;
  }

  const subjectCounts = {};
  const guideCounts = {};
  subjects.forEach((subject, idx) => {
    const sCount = Math.max(12, Math.round(total * (0.28 / (idx + 1))));
    subjectCounts[subject.id] = sCount;
    (subject.guides || []).forEach((guide, gIdx) => {
      if (!guide.htmlFile) return;
      guideCounts[`${subject.id}/${guide.id}`] = Math.max(5, Math.round(sCount * (0.65 / (gIdx + 1))));
    });
  });

  const hourly = [
    14, 9, 5, 2, 1, 1, 2, 6, 15, 28, 36, 42,
    38, 34, 41, 49, 53, 58, 66, 74, 82, 79, 55, 31,
  ];

  const now = Date.now();
  const firstSub = subjects[0];
  const firstGuide = firstSub?.guides?.find((g) => g.htmlFile);

  return {
    total,
    subjects: subjectCounts,
    guides: guideCounts,
    daily,
    hourly,
    devices: { mobile: Math.round(total * 0.58), desktop: Math.round(total * 0.37), tablet: Math.round(total * 0.05) },
    referrers: {
      directo: Math.round(total * 0.52),
      whatsapp: Math.round(total * 0.31),
      google: Math.round(total * 0.11),
      'campus-utn': Math.round(total * 0.06),
    },
    recent: [
      { ts: new Date(now - 90 * 1000).toISOString(), type: 'guide', subjectId: firstSub?.id || null, guideId: firstGuide?.id || null, device: 'mobile' },
      { ts: new Date(now - 6 * 60 * 1000).toISOString(), type: 'subject', subjectId: subjects[1]?.id || firstSub?.id || null, guideId: null, device: 'desktop' },
      { ts: new Date(now - 18 * 60 * 1000).toISOString(), type: 'site', subjectId: null, guideId: null, device: 'mobile' },
    ],
  };
}

function DailyAreaChart({ series }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 680;
  const height = 220;
  const pad = { top: 20, right: 16, bottom: 32, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    4,
    ...series.map((d) => Math.max(d.total, d.guides)),
  );
  const niceMax = Math.ceil(maxVal / 4) * 4;

  const getX = (i) => {
    if (series.length <= 1) return pad.left + plotW / 2;
    return pad.left + (i / (series.length - 1)) * plotW;
  };
  const getY = (val) => pad.top + plotH - (val / niceMax) * plotH;

  const totalPoints = series.map((d, i) => `${getX(i)},${getY(d.total)}`).join(' ');
  const guidePoints = series.map((d, i) => `${getX(i)},${getY(d.guides)}`).join(' ');

  const areaPath = series.length > 0
    ? `M ${getX(0)},${pad.top + plotH} `
      + series.map((d, i) => `L ${getX(i)},${getY(d.total)}`).join(' ')
      + ` L ${getX(series.length - 1)},${pad.top + plotH} Z`
    : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));
  const labelStep = series.length > 14 ? Math.ceil(series.length / 7) : series.length > 7 ? 2 : 1;
  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : null;

  return (
    <div style={{ position: 'relative' }}>
      {activePoint && (
        <div className="admin-tooltip">
          <strong>{formatShortDate(activePoint.dateKey)}</strong>
          <span>· {formatVisits(activePoint.total)} visitas</span>
          <span>· {formatVisits(activePoint.guides)} guías</span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        role="img"
        aria-label="Evolución diaria de visitas y guías abiertas"
      >
        <defs>
          <linearGradient id="adminTotalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((val) => {
          const y = getY(val);
          return (
            <g key={val}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="rgba(148, 163, 184, 0.14)"
                strokeDasharray="3 4"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11"
              >
                {val}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#adminTotalGrad)" />}

        {series.length > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#c084fc"
              strokeWidth="2"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={guidePoints}
            />
            <polyline
              fill="none"
              stroke="#60a5fa"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={totalPoints}
            />
          </>
        )}

        {series.map((d, i) => {
          const cx = getX(i);
          const cyTotal = getY(d.total);
          const cyGuide = getY(d.guides);
          const isHovered = hoveredIdx === i;
          const showLabel = i % labelStep === 0 || i === series.length - 1;

          return (
            <g
              key={d.dateKey}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'crosshair' }}
            >
              <rect
                x={cx - (plotW / Math.max(series.length, 1)) / 2}
                y={pad.top}
                width={plotW / Math.max(series.length, 1)}
                height={plotH}
                fill="transparent"
              />
              {isHovered && (
                <line
                  x1={cx}
                  x2={cx}
                  y1={pad.top}
                  y2={pad.top + plotH}
                  stroke="rgba(148, 163, 184, 0.35)"
                />
              )}
              <circle
                cx={cx}
                cy={cyGuide}
                r={isHovered ? 4.5 : 2.5}
                fill="#c084fc"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <circle
                cx={cx}
                cy={cyTotal}
                r={isHovered ? 5.5 : 3.2}
                fill="#60a5fa"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {showLabel && (
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  fill={isHovered ? '#f8fafc' : '#94a3b8'}
                  fontSize="11"
                  fontWeight={isHovered ? 700 : 400}
                >
                  {formatShortDate(d.dateKey)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="admin-legend">
        <span><i style={{ background: '#60a5fa' }} /> Visitas al sitio</span>
        <span><i style={{ background: '#c084fc' }} /> Guías abiertas</span>
      </div>
    </div>
  );
}

function HourlyHistogram({ hourly }) {
  const [hoveredHour, setHoveredHour] = useState(null);
  const maxVal = Math.max(1, ...hourly);
  const peakHour = hourly.reduce((best, val, idx) => (val > hourly[best] ? idx : best), 0);
  const hasAny = hourly.some((v) => v > 0);

  return (
    <div>
      <div className="admin-hourly-grid" role="img" aria-label="Distribución de visitas por hora del día (Argentina)">
        {hourly.map((val, hour) => {
          const pct = Math.max(val > 0 ? 8 : 3, Math.round((val / maxVal) * 100));
          const isPeak = hasAny && hour === peakHour;
          const isHovered = hoveredHour === hour;
          return (
            <div
              key={hour}
              className="admin-hourly-col"
              onMouseEnter={() => setHoveredHour(hour)}
              onMouseLeave={() => setHoveredHour(null)}
              title={`${String(hour).padStart(2, '0')}:00 hs · ${formatVisits(val)} visitas`}
            >
              <div className="admin-hourly-bar-wrap">
                <div
                  className="admin-hourly-bar"
                  style={{
                    height: `${pct}%`,
                    background: isPeak
                      ? 'linear-gradient(to top, #f59e0b, #fbbf24)'
                      : isHovered
                        ? 'linear-gradient(to top, #6366f1, #a855f7)'
                        : 'linear-gradient(to top, rgba(59, 130, 246, 0.5), rgba(96, 165, 250, 0.9))',
                    opacity: val > 0 ? 1 : 0.25,
                  }}
                />
              </div>
              <span className="admin-hourly-label">
                {hour % 3 === 0 ? `${hour}h` : ''}
              </span>
            </div>
          );
        })}
      </div>

      <div className="admin-card-footnote">
        {hoveredHour !== null ? (
          <span>
            <strong>{String(hoveredHour).padStart(2, '0')}:00 hs</strong>: {formatVisits(hourly[hoveredHour])} visitas
          </span>
        ) : hasAny ? (
          <span>
            Hora pico: <strong>{String(peakHour).padStart(2, '0')}:00 hs</strong> ({formatVisits(hourly[peakHour])} visitas) · Hora AR (UTC-3)
          </span>
        ) : (
          <span>Todavía no hay visitas registradas por franja horaria.</span>
        )}
      </div>
    </div>
  );
}

function DeviceDonutChart({ devices }) {
  const total = (devices.mobile || 0) + (devices.desktop || 0) + (devices.tablet || 0);
  const items = [
    { key: 'mobile', label: 'Celular', value: devices.mobile || 0, color: '#3b82f6', Icon: Smartphone },
    { key: 'desktop', label: 'Escritorio', value: devices.desktop || 0, color: '#8b5cf6', Icon: Monitor },
    { key: 'tablet', label: 'Tablet', value: devices.tablet || 0, color: '#10b981', Icon: Tablet },
  ];

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div className="admin-donut-wrap">
      <svg viewBox="0 0 120 120" width="124" height="124" role="img" aria-label="Distribución de dispositivos">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth="14"
        />
        {total > 0 && items.map((item) => {
          const ratio = item.value / total;
          const dash = ratio * circumference;
          const offset = -accumulated * circumference;
          accumulated += ratio;
          if (dash <= 0) return null;
          return (
            <circle
              key={item.key}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth="14"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={offset}
              transform="rotate(-90 60 60)"
            />
          );
        })}
        <text x="60" y="57" textAnchor="middle" fill="#f8fafc" fontSize="16" fontWeight="800">
          {formatVisits(total)}
        </text>
        <text x="60" y="72" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
          sesiones
        </text>
      </svg>

      <div className="admin-donut-legend">
        {items.map(({ key, label, value, color, Icon }) => {
          const pct = total > 0 ? Math.round((value / total) * 100) : 0;
          return (
            <div key={key} className="admin-donut-row">
              <span className="admin-donut-name">
                <span className="admin-dot" style={{ background: color }} />
                <Icon size={14} color={color} />
                {label}
              </span>
              <span className="admin-donut-val">
                <strong>{pct}%</strong> ({formatVisits(value)})
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDashboard({ subjects, visitStats, presence = null, onRefresh, onClose }) {
  const [rangeDays, setRangeDays] = useState(14);
  const [refreshing, setRefreshing] = useState(false);
  const [useDemo, setUseDemo] = useState(false);

  const demoStats = useMemo(() => buildDemoStats(subjects), [subjects]);
  const stats = useDemo ? demoStats : visitStats;

  const subjectMap = useMemo(() => {
    const map = new Map();
    for (const s of subjects) {
      map.set(s.id, s);
    }
    return map;
  }, [subjects]);

  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const handleExport = () => {
    if (!stats) return;
    const blob = new Blob([JSON.stringify(stats, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aprobamos-utn-metricas-${getArgentinaDateKey(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const dailySeries = useMemo(() => {
    const daily = stats?.daily || {};
    const rows = [];
    for (let i = rangeDays - 1; i >= 0; i -= 1) {
      const dateKey = getArgentinaDateKey(i);
      const entry = daily[dateKey];
      rows.push({
        dateKey,
        total: entry?.total || 0,
        guides: entry?.guides || 0,
      });
    }
    return rows;
  }, [stats, rangeDays]);

  const todayKey = getArgentinaDateKey(0);
  const todayStats = stats?.daily?.[todayKey] || { total: 0, guides: 0 };

  const last7Total = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < 7; i += 1) {
      sum += stats?.daily?.[getArgentinaDateKey(i)]?.total || 0;
    }
    return sum;
  }, [stats]);

  const subjectRanking = useMemo(() => {
    const counts = stats?.subjects || {};
    const list = subjects.map((subject) => ({
      subject,
      visits: Number(counts[subject.id]) || 0,
    }));
    list.sort((a, b) => b.visits - a.visits || a.subject.name.localeCompare(b.subject.name));
    return list;
  }, [subjects, stats]);

  const guideRanking = useMemo(() => {
    const counts = stats?.guides || {};
    const list = [];
    for (const subject of subjects) {
      for (const guide of subject.guides || []) {
        if (!guide.htmlFile) continue;
        const key = `${subject.id}/${guide.id}`;
        list.push({
          key,
          subject,
          guide,
          visits: Number(counts[key]) || 0,
        });
      }
    }
    list.sort((a, b) => b.visits - a.visits || a.guide.title.localeCompare(b.guide.title));
    return list;
  }, [subjects, stats]);

  const totalGuideOpens = useMemo(
    () => guideRanking.reduce((acc, item) => acc + item.visits, 0),
    [guideRanking],
  );

  const authorRanking = useMemo(() => {
    const map = new Map();
    for (const item of guideRanking) {
      const authors = Array.isArray(item.guide.author)
        ? item.guide.author
        : item.guide.author
          ? [item.guide.author]
          : [];
      for (const author of authors) {
        const current = map.get(author) || { author, visits: 0, guides: 0 };
        current.visits += item.visits;
        current.guides += 1;
        map.set(author, current);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.visits - a.visits || b.guides - a.guides);
  }, [guideRanking]);

  const referrerList = useMemo(() => {
    const raw = stats?.referrers || {};
    return Object.entries(raw)
      .map(([source, count]) => ({ source, count: Number(count) || 0 }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [stats]);

  const topSubject = subjectRanking[0];
  const maxSubjectVisits = Math.max(1, ...subjectRanking.map((s) => s.visits));
  const maxGuideVisits = Math.max(1, ...guideRanking.slice(0, 10).map((g) => g.visits));
  const totalSubjectVisits = Math.max(1, subjectRanking.reduce((acc, s) => acc + s.visits, 0));
  const maxReferrerVisits = Math.max(1, ...referrerList.map((r) => r.count));
  const maxAuthorVisits = Math.max(1, ...authorRanking.map((a) => a.visits));

  return (
    <div className="animate-fade-in admin-page">
      <div className="admin-topbar">
        <div className="admin-topbar-left">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            <ArrowLeft size={16} /> Volver al sitio
          </button>
          <span className="admin-secret-pill">
            <ShieldCheck size={14} /> Panel Interno · Métricas
          </span>
          <LivePresenceBadge
            count={useDemo ? 14 : presence?.online}
            variant="admin"
          />
        </div>

        <div className="admin-topbar-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setUseDemo((prev) => !prev)}
            style={{
              padding: '0.5rem 0.9rem',
              fontSize: '0.85rem',
              borderColor: useDemo ? 'rgba(251, 191, 36, 0.5)' : undefined,
              color: useDemo ? '#fbbf24' : undefined,
            }}
          >
            <Sparkles size={15} /> {useDemo ? 'Viendo Demo' : 'Vista Demo'}
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleRefresh}
            disabled={refreshing || useDemo}
            style={{ padding: '0.5rem 0.9rem', fontSize: '0.85rem' }}
          >
            <RefreshCw
              size={15}
              style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }}
            />
            Actualizar
          </button>

          <button
            type="button"
            className="btn"
            onClick={handleExport}
            disabled={!stats}
            style={{ padding: '0.5rem 0.95rem', fontSize: '0.85rem' }}
          >
            <Download size={15} /> Exportar JSON
          </button>
        </div>
      </div>

      {!stats && (
        <div className="glass-panel text-center" style={{ marginBottom: '1.5rem', padding: '2rem' }}>
          <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
            No se pudo leer <code>/.netlify/functions/visits</code> en este entorno.
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
            En producción (Netlify) los datos reales aparecen acá automáticamente. Podés activar la vista demo para previsualizar todos los gráficos.
          </p>
          <button type="button" className="btn" onClick={() => setUseDemo(true)}>
            <Sparkles size={16} /> Ver con datos de ejemplo
          </button>
        </div>
      )}

      {stats && (
        <>
          {useDemo && (
            <div className="admin-demo-banner">
              <Sparkles size={15} />
              <span>Estás viendo <strong>datos simulados de ejemplo</strong>. Tocá &ldquo;Viendo Demo&rdquo; para volver a las métricas reales.</span>
            </div>
          )}

          {/* ── KPIs ── */}
          <div className="admin-kpi-grid">
            <div className="glass-panel admin-kpi-card">
              <div className="admin-kpi-head">
                <span>Visitas Totales</span>
                <Eye size={18} color="#60a5fa" />
              </div>
              <div className="admin-kpi-value">{formatVisits(stats.total)}</div>
              <div className="admin-kpi-sub">
                {formatVisits(last7Total)} en los últimos 7 días
              </div>
            </div>

            <div className="glass-panel admin-kpi-card">
              <div className="admin-kpi-head">
                <span>Visitas Hoy</span>
                <Flame size={18} color="#f59e0b" />
              </div>
              <div className="admin-kpi-value">{formatVisits(todayStats.total)}</div>
              <div className="admin-kpi-sub">
                {formatVisits(todayStats.guides)} guías abiertas hoy
              </div>
            </div>

            <div className="glass-panel admin-kpi-card">
              <div className="admin-kpi-head">
                <span>Guías Abiertas</span>
                <BookOpen size={18} color="#c084fc" />
              </div>
              <div className="admin-kpi-value">{formatVisits(totalGuideOpens)}</div>
              <div className="admin-kpi-sub">
                {stats.total > 0 ? (totalGuideOpens / stats.total).toFixed(2) : '0.00'} guías por visita
              </div>
            </div>

            <div className="glass-panel admin-kpi-card">
              <div className="admin-kpi-head">
                <span>Materia Top</span>
                <TrendingUp size={18} color="#10b981" />
              </div>
              <div className="admin-kpi-value" style={{ fontSize: '1.65rem' }}>
                {topSubject && topSubject.visits > 0 ? topSubject.subject.shortName : '—'}
              </div>
              <div className="admin-kpi-sub">
                {topSubject && topSubject.visits > 0
                  ? `${formatVisits(topSubject.visits)} visitas · ${topSubject.subject.name}`
                  : 'Sin visitas aún'}
              </div>
            </div>
          </div>

          {/* ── Evolución diaria + Horarios ── */}
          <div className="admin-grid-main">
            <section className="glass-panel admin-card">
              <div className="admin-card-head">
                <div>
                  <h2 className="admin-card-title">
                    <BarChart3 size={18} color="#60a5fa" /> Evolución Diaria
                  </h2>
                  <p className="admin-card-desc">Visitas únicas por sesión y aperturas de guías</p>
                </div>
                <div className="admin-range-tabs">
                  {[7, 14, 30].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`admin-range-btn ${rangeDays === d ? 'is-active' : ''}`}
                      onClick={() => setRangeDays(d)}
                    >
                      {d}D
                    </button>
                  ))}
                </div>
              </div>
              <DailyAreaChart series={dailySeries} />
            </section>

            <section className="glass-panel admin-card">
              <div className="admin-card-head">
                <div>
                  <h2 className="admin-card-title">
                    <Clock size={18} color="#fbbf24" /> Horarios de Estudio
                  </h2>
                  <p className="admin-card-desc">Distribución por hora del día (Argentina)</p>
                </div>
              </div>
              <HourlyHistogram hourly={stats.hourly || Array(24).fill(0)} />
            </section>
          </div>

          {/* ── Materias + Dispositivos / Referrers ── */}
          <div className="admin-grid-two">
            <section className="glass-panel admin-card">
              <div className="admin-card-head">
                <div>
                  <h2 className="admin-card-title">
                    <BookOpen size={18} color="#60a5fa" /> Ranking de Materias
                  </h2>
                  <p className="admin-card-desc">Visitas acumuladas por materia</p>
                </div>
              </div>

              <div className="admin-bar-list">
                {subjectRanking.map(({ subject, visits }) => {
                  const pct = Math.round((visits / maxSubjectVisits) * 100);
                  const share = Math.round((visits / totalSubjectVisits) * 100);
                  return (
                    <div key={subject.id} className="admin-bar-item">
                      <div className="admin-bar-row">
                        <span className="admin-bar-name">
                          <span className="admin-dot" style={{ background: subject.color }} />
                          <strong>{subject.shortName}</strong>
                          <span className="admin-bar-muted">{subject.name}</span>
                        </span>
                        <span className="admin-bar-val">
                          {formatVisits(visits)} <small>({share}%)</small>
                        </span>
                      </div>
                      <div className="admin-bar-track">
                        <div
                          className="admin-bar-fill"
                          style={{ width: `${Math.max(visits > 0 ? 3 : 0, pct)}%`, background: subject.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="admin-stack">
              <section className="glass-panel admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2 className="admin-card-title">
                      <Smartphone size={18} color="#c084fc" /> Dispositivos
                    </h2>
                    <p className="admin-card-desc">Desde dónde estudian los alumnos</p>
                  </div>
                </div>
                <DeviceDonutChart devices={stats.devices || { mobile: 0, desktop: 0, tablet: 0 }} />
              </section>

              <section className="glass-panel admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2 className="admin-card-title">
                      <Globe size={18} color="#10b981" /> Origen del Tráfico
                    </h2>
                    <p className="admin-card-desc">Referrers detectados al ingresar</p>
                  </div>
                </div>

                {referrerList.length === 0 ? (
                  <p className="admin-empty">Sin datos de origen registrados todavía.</p>
                ) : (
                  <div className="admin-bar-list">
                    {referrerList.map((ref) => (
                      <div key={ref.source} className="admin-bar-item">
                        <div className="admin-bar-row">
                          <span className="admin-bar-name" style={{ textTransform: 'capitalize' }}>
                            {ref.source}
                          </span>
                          <span className="admin-bar-val">{formatVisits(ref.count)}</span>
                        </div>
                        <div className="admin-bar-track">
                          <div
                            className="admin-bar-fill"
                            style={{
                              width: `${Math.max(4, Math.round((ref.count / maxReferrerVisits) * 100))}%`,
                              background: 'linear-gradient(to right, #10b981, #34d399)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* ── Top Guías + Autores & Actividad Reciente ── */}
          <div className="admin-grid-two">
            <section className="glass-panel admin-card">
              <div className="admin-card-head">
                <div>
                  <h2 className="admin-card-title">
                    <Flame size={18} color="#f59e0b" /> Top 10 Guías Más Visitadas
                  </h2>
                  <p className="admin-card-desc">Guías interactivas ordenadas por aperturas</p>
                </div>
              </div>

              <div className="admin-bar-list">
                {guideRanking.slice(0, 10).map((item, idx) => {
                  const pct = Math.round((item.visits / maxGuideVisits) * 100);
                  return (
                    <div key={item.key} className="admin-bar-item">
                      <div className="admin-bar-row">
                        <span className="admin-bar-name">
                          <span className="admin-rank-num">#{idx + 1}</span>
                          <strong style={{ color: item.subject.color }}>{item.subject.shortName}</strong>
                          <span>{item.guide.title}</span>
                          {item.guide.author && (
                            <AuthorBadge
                              author={item.guide.author}
                              label={Array.isArray(item.guide.author) ? item.guide.author.join('+') : item.guide.author}
                              style={{ fontSize: '0.68rem', padding: '0.12rem 0.45rem' }}
                            />
                          )}
                        </span>
                        <span className="admin-bar-val">{formatVisits(item.visits)}</span>
                      </div>
                      <div className="admin-bar-track">
                        <div
                          className="admin-bar-fill"
                          style={{
                            width: `${Math.max(item.visits > 0 ? 3 : 0, pct)}%`,
                            background: item.subject.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="admin-stack">
              <section className="glass-panel admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2 className="admin-card-title">
                      <Award size={18} color="#fbbf24" /> Impacto por Autor
                    </h2>
                    <p className="admin-card-desc">Visitas sumadas por las guías de cada autor</p>
                  </div>
                </div>

                <div className="admin-bar-list">
                  {authorRanking.map((entry) => (
                    <div key={entry.author} className="admin-bar-item">
                      <div className="admin-bar-row">
                        <span className="admin-bar-name">
                          <AuthorBadge
                            author={entry.author}
                            label={entry.author}
                            style={{ fontSize: '0.75rem', padding: '0.18rem 0.6rem' }}
                          />
                          <span className="admin-bar-muted">
                            {entry.guides} {entry.guides === 1 ? 'guía' : 'guías'}
                          </span>
                        </span>
                        <span className="admin-bar-val">{formatVisits(entry.visits)}</span>
                      </div>
                      <div className="admin-bar-track">
                        <div
                          className="admin-bar-fill"
                          style={{
                            width: `${Math.max(entry.visits > 0 ? 4 : 0, Math.round((entry.visits / maxAuthorVisits) * 100))}%`,
                            background: 'linear-gradient(to right, #f59e0b, #fbbf24)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="glass-panel admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2 className="admin-card-title">
                      <Activity size={18} color="#38bdf8" /> Actividad Reciente
                    </h2>
                    <p className="admin-card-desc">Últimos eventos registrados</p>
                  </div>
                </div>

                {(!stats.recent || stats.recent.length === 0) ? (
                  <p className="admin-empty">Sin eventos recientes registrados todavía.</p>
                ) : (
                  <div className="admin-feed">
                    {stats.recent.slice(0, 10).map((ev, i) => {
                      const sub = ev.subjectId ? subjectMap.get(ev.subjectId) : null;
                      const guide = sub && ev.guideId
                        ? (sub.guides || []).find((g) => g.id === ev.guideId)
                        : null;
                      const label = ev.type === 'guide' && sub && guide
                        ? `${sub.shortName} · ${guide.title}`
                        : ev.type === 'subject' && sub
                          ? `Materia ${sub.shortName}`
                          : 'Ingreso al portal';

                      return (
                        <div key={`${ev.ts}-${i}`} className="admin-feed-row">
                          <span className="admin-feed-main">
                            <span
                              className="admin-dot"
                              style={{ background: sub?.color || '#60a5fa' }}
                            />
                            <span>{label}</span>
                          </span>
                          <span className="admin-feed-meta">
                            <span>{ev.device}</span>
                            <span>·</span>
                            <span>{formatRelativeTime(ev.ts)}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
