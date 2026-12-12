export default function PageSkeleton() {
  return (
    <div className="container page" role="status" aria-label="Loading">
      <div className="skeleton skeleton-title" />
      <div className="grid">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton skeleton-card" />)}
      </div>
    </div>
  );
}
