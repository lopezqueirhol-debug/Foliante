import { Doughnut } from 'react-chartjs-2';
import { readToken } from '../charts/token-colors';
import '../charts/register-chart';

interface FavoritesChartProps {
  favorites: number;
  total: number;
}

export function FavoritesChart({ favorites, total }: FavoritesChartProps) {
  const chartData = {
    labels: ['Favoritos', 'Resto'],
    datasets: [
      {
        data: [favorites, total - favorites],
        backgroundColor: [readToken('--accent'), readToken('--border')],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  return (
    <div className="chart-container">
      <Doughnut data={chartData} options={options} />
    </div>
  );
}
