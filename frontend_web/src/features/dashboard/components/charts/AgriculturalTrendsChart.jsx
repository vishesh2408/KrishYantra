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

const AgriculturalTrendsChart = () => {
    const data = {
        labels: ['2020', '2021', '2022', '2023', '2024 (Proj)', '2025 (Proj)'],
        datasets: [
            {
                label: 'Wheat Production (MT)',
                data: [102, 108, 105, 112, 118, 125],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true,
            },
            {
                label: 'Rice Production (MT)',
                data: [118, 122, 129, 132, 138, 142],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: { position: 'top', labels: { boxWidth: 10, font: { size: 10 } } },
            tooltip: { mode: 'index', intersect: false },
        },
        scales: {
            y: {
                beginAtZero: false,
                grid: { borderDash: [5, 5] },
                title: { display: true, text: 'Million Tonnes', font: { size: 10 } }
            },
            x: { grid: { display: false } }
        },
        maintainAspectRatio: false,
    };

    return (
        <div className="h-64 w-full">
            <Line data={data} options={options} />
        </div>
    );
};

export default AgriculturalTrendsChart;
