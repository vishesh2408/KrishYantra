import { Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

const ModelPerformanceChart = () => {
    const data = {
        labels: ['Accuracy', 'Precision', 'Recall', 'F1-Score', 'Latencey (ms)', 'Data Coverage'],
        datasets: [
            {
                label: 'Crop Advisor v2.1',
                data: [94, 91, 89, 90, 85, 96],
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderColor: '#10b981',
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#fff',
            },
            {
                label: 'Disease Model v1.4',
                data: [88, 85, 92, 88, 70, 82],
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderColor: '#3b82f6',
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { font: { size: 10, weight: 'bold' }, usePointStyle: true, padding: 15 }
            },
        },
        scales: {
            r: {
                angleLines: { display: true },
                suggestedMin: 50,
                suggestedMax: 100,
                ticks: { display: false }
            },
        },
        maintainAspectRatio: false,
    };

    return (
        <div className="h-72 w-full flex items-center justify-center">
            <Radar data={data} options={options} />
        </div>
    );
};

export default ModelPerformanceChart;
