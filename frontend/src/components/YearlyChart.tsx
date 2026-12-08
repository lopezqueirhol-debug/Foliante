import { Bar } from 'react-chartjs-2';
import type { FinishedByYear } from '../stats/book-totals';
import { readToken } from '../charts/token-colors';
import '../charts/register-chart';

interface YearlyChartProps {
  data: FinishedByYear[];
}

export function YearlyChart({ data }: YearlyChartProps) {
  const chartData = {
    labels: data.map((item) => item.year),
    datasets: [
      {
        label: 'Libros terminados por año',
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
