interface StatCardProps {
  title: string;
  value: number;
  hint?: string;
  tone?: 'books' | 'finished' | 'favorites';
}

export function StatCard({ title, value, hint, tone }: StatCardProps) {
  const className = tone ? `stat-card stat-card--${tone}` : 'stat-card';
  return (
    <article className={className}>
      <h3>{title}</h3>
      <p>{value}</p>
      {hint && <small>{hint}</small>}
    </article>
  );
}
