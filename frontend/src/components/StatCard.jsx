export default function StatCard({ title, value, subtitle, accent = 'blue' }) {
  return (
    <article className={`stat-card stat-accent-${accent}`}>
      <p className="stat-title">{title}</p>
      <p className="stat-value">{value}</p>
      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </article>
  );
}
