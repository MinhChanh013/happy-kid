function Block({ className }: { className: string }) {
  return <div className={className} />;
}

export function AdminPageSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="admin-page-skeleton" aria-busy="true" aria-label="Đang tải trang">
      <Block className="admin-page-skeleton__bar" />
      <Block className="admin-page-skeleton__title" />
      <Block className="admin-page-skeleton__line admin-page-skeleton__line--short" />
      <div className="admin-page-skeleton__stats">
        {Array.from({ length: 4 }).map((_, i) => (
          <Block key={i} className="admin-page-skeleton__stat" />
        ))}
      </div>
      <div className="admin-panel admin-page-skeleton__panel">
        <Block className="admin-page-skeleton__panel-head" />
        <Block className="admin-page-skeleton__table-head" />
        {Array.from({ length: rows }).map((_, i) => (
          <Block key={i} className="admin-page-skeleton__table-row" />
        ))}
      </div>
    </div>
  );
}