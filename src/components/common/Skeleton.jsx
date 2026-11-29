export function Skeleton({ width = '100%', height = 16, style = {} }) {
  return (
    <div
      className="skeleton"
      aria-hidden="true"
      style={{ width, height, ...style }}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="container" style={{ padding: '2rem 1rem' }} aria-busy="true" aria-label="Loading page">
      <Skeleton width="240px" height={28} style={{ marginBottom: 12 }} />
      <Skeleton width="360px" height={16} style={{ marginBottom: 24, maxWidth: '100%' }} />
      <div className="grid-stats" style={{ marginBottom: 24 }}>
        <Skeleton height={96} />
        <Skeleton height={96} />
        <Skeleton height={96} />
        <Skeleton height={96} />
      </div>
      <Skeleton height={240} />
    </div>
  );
}
