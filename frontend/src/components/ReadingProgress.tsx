interface ReadingProgressProps {
  finished: number;
  total: number;
}

export function ReadingProgress({ finished, total }: ReadingProgressProps) {
  const percent = total === 0 ? 0 : Math.round((finished / total) * 100);

  return (
    <div className="reading-progress">
      <div className="reading-progress-header">
        <span>Progreso de lectura</span>
        <strong>{percent}%</strong>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Progreso de lectura"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <small>
        {finished} de {total} libros terminados
      </small>
    </div>
  );
}
