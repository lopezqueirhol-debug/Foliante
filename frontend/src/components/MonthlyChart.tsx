import { Bar } from 'react-chartjs-2';
import { FinishedByMonth } from '../api/stats';
import { readToken } from '../charts/token-colors';
import '../charts/register-chart';

interface MonthlyChartProps {
  data: FinishedByMonth[];
}

export function MonthlyChart({ data }: MonthlyChartProps) {
  const chartData = {
    labels: data.map((item) => item.month),
    datasets: [
      {
        label: 'Libros terminados',
        data: data.map((item) => item.count),
        backgroundColor: readToken('--accent'),
      },
    ],
  };

  const options = {
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return <Bar data={chartData} options={options} />;
}
