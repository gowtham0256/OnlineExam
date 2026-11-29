export function TrendLineChart({
  data = [],
  height = 200,
  color = 'var(--color-primary)',
  unit = '%',
  ariaLabel = 'Trend line chart',
}) {
  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }

  const width = 560;
  const padX = 36;
  const padY = 22;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padX + plotW / 2
        : padX + (idx / (data.length - 1)) * plotW;
    const clampedVal = Math.min(100, Math.max(0, Number(d.value) || 0));
    const y = padY + plotH - (clampedVal / 100) * plotH;
    return { x, y, ...d, clampedVal };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const gridLevels = [0, 25, 50, 75, 100];

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', minWidth: 280 }}
        role="img"
        aria-label={ariaLabel}
      >
        <title>{ariaLabel}</title>
        {gridLevels.map((lvl) => {
          const y = padY + plotH - (lvl / 100) * plotH;
          return (
            <g key={lvl}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="var(--border-default)"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 6}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--text-muted)"
              >
                {lvl}
              </text>
            </g>
          );
        })}

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {points.map((p) => (
          <g key={p.id || p.label}>
            <circle cx={p.x} cy={p.y} r="4.5" fill={color} stroke="var(--bg-surface)" strokeWidth="2">
              <title>{`${p.title || p.label} (${p.date || ''}): ${p.clampedVal}${unit}`}</title>
            </circle>
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fontSize="10"
              fill="var(--text-muted)"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HorizontalBarChart({ items = [], valueKey = 'averageScore', labelKey = 'subject', unit = '%' }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {items.map((item) => {
        const val = Math.min(100, Math.max(0, Number(item[valueKey]) || 0));
        const barColor =
          val >= 70
            ? 'var(--color-success)'
            : val >= 50
              ? 'var(--color-primary)'
              : 'var(--color-warning)';

        return (
          <div key={item[labelKey]}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.85rem',
                marginBottom: '0.3rem',
                gap: '0.5rem',
              }}
            >
              <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                {item[labelKey]}
              </span>
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                {val}
                {unit}
              </span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{ width: `${val}%`, backgroundColor: barColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PassFailDonutChart({ passCount = 0, failCount = 0 }) {
  const total = passCount + failCount;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const passFraction = total > 0 ? passCount / total : 0;
  const passStroke = passFraction * circumference;
  const passPct = total > 0 ? Math.round(passFraction * 100) : 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
      <svg
        width="136"
        height="136"
        viewBox="0 0 136 136"
        role="img"
        aria-label={`Pass and fail distribution: ${passCount} passed, ${failCount} failed`}
      >
        <title>Pass and Fail Distribution</title>
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke={total > 0 ? 'var(--color-error)' : 'var(--border-default)'}
          strokeWidth="16"
        />
        {total > 0 && passCount > 0 && (
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="none"
            stroke="var(--color-success)"
            strokeWidth="16"
            strokeDasharray={`${passStroke} ${circumference}`}
            transform="rotate(-90 68 68)"
          />
        )}
        <text
          x="68"
          y="65"
          textAnchor="middle"
          fontSize="18"
          fontWeight="700"
          fill="var(--text-primary)"
        >
          {passPct}%
        </text>
        <text
          x="68"
          y="83"
          textAnchor="middle"
          fontSize="11"
          fill="var(--text-muted)"
        >
          Pass Rate
        </text>
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              backgroundColor: 'var(--color-success)',
              display: 'inline-block',
            }}
          />
          <span>
            Passed: <strong>{passCount}</strong>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              backgroundColor: 'var(--color-error)',
              display: 'inline-block',
            }}
          />
          <span>
            Failed: <strong>{failCount}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
