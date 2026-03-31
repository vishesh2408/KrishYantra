import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const ApplicationsChart = () => {
    const data = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
            {
                label: 'New Applications',
                data: [4, 9, 14, 10, 22, 30],
                borderColor: '#10b981', // emerald-500
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#10b981',
                pointHoverBackgroundColor: '#10b981',
                pointHoverBorderColor: '#fff',
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: '#1f2937',
                padding: 12,
                titleFont: { family: 'sans-serif', size: 13 },
                bodyFont: { family: 'sans-serif', size: 13 },
                displayColors: false,
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { family: 'sans-serif', size: 11 } },
            },
            y: {
                grid: {
                    color: '#e5e7eb',
                    borderDash: [5, 5],
                },
                ticks: { font: { family: 'sans-serif', size: 11 } },
                beginAtZero: true,
            },
        },
        maintainAspectRatio: false,
    };

    return (
        <div className="h-64 w-full">
            <Line data={data} options={options} />
        </div>
    );
};

export default ApplicationsChart;
