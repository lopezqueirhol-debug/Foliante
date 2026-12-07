interface StatCardProps {
  title: string;
  value: number;
  hint?: string;
}

export function StatCard({ title, value, hint }: StatCardProps) {
  return (
    <article>
      <h3>{title}</h3>
      <p>{value}</p>
      {hint && <small>{hint}</small>}
    </article>
  );
}
