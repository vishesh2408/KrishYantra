import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const RegionalProductivityChart = () => {
    const data = {
        labels: ['Punjab', 'Haryana', 'UP', 'MP', 'Maharashtra', 'Telangana'],
        datasets: [
            {
                label: 'Yield (Tons/Ha)',
                data: [4.2, 3.8, 3.5, 3.1, 2.9, 3.3],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)', // emerald
                    'rgba(59, 130, 246, 0.8)', // blue
                    'rgba(139, 92, 246, 0.8)', // violet
                    'rgba(245, 158, 11, 0.8)', // amber
                    'rgba(239, 68, 68, 0.8)',  // red
                    'rgba(14, 165, 233, 0.8)'  // light blue
                ],
                borderRadius: 8,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1e293b',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
            },
        },
        scales: {
            x: { grid: { display: false } },
            y: {
                beginAtZero: true,
                grid: { borderDash: [5, 5] },
                ticks: { stepSize: 1 }
            },
        },
        maintainAspectRatio: false,
    };

    return (
        <div className="h-64 w-full">
            <Bar data={data} options={options} />
        </div>
    );
};

export default RegionalProductivityChart;
