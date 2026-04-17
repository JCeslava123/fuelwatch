import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatChartDate } from '../utils/helpers';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function PriceChart({ history = [], title = 'Price History' }) {
  if (!history || history.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-500 text-sm font-body">
        No price history available yet.
      </div>
    );
  }

  const labels = history.map((h) => formatChartDate(h.date || h._id));

  const datasets = [
    {
      label: 'Regular',
      data: history.map((h) => h.regular ? +Number(h.regular).toFixed(2) : null),
      borderColor: '#60a5fa',
      backgroundColor: 'rgba(96,165,250,0.08)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#60a5fa',
      pointBorderColor: '#0a0f1a',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      spanGaps: true,
    },
    {
      label: 'Premium',
      data: history.map((h) => h.premium ? +Number(h.premium).toFixed(2) : null),
      borderColor: '#c084fc',
      backgroundColor: 'rgba(192,132,252,0.05)',
      tension: 0.4,
      fill: false,
      pointBackgroundColor: '#c084fc',
      pointBorderColor: '#0a0f1a',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      spanGaps: true,
    },
    {
      label: 'Diesel',
      data: history.map((h) => h.diesel ? +Number(h.diesel).toFixed(2) : null),
      borderColor: '#4ade80',
      backgroundColor: 'rgba(74,222,128,0.05)',
      tension: 0.4,
      fill: false,
      pointBackgroundColor: '#4ade80',
      pointBorderColor: '#0a0f1a',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      spanGaps: true,
    },
  ];

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#94a3b8',
          font: { family: 'JetBrains Mono', size: 11 },
          boxWidth: 12,
          boxHeight: 2,
          usePointStyle: true,
          pointStyle: 'line',
        },
      },
      tooltip: {
        backgroundColor: '#1e293b',
        borderColor: '#334155',
        borderWidth: 1,
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        padding: 12,
        titleFont: { family: 'Rajdhani', size: 13, weight: '600' },
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        callbacks: {
          label: (ctx) => `  ${ctx.dataset.label}: ₱${ctx.raw?.toFixed(2) ?? '—'}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#475569', font: { family: 'JetBrains Mono', size: 10 } },
        border: { color: '#1e293b' },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#475569',
          font: { family: 'JetBrains Mono', size: 10 },
          callback: (v) => `₱${v}`,
        },
        border: { color: '#1e293b' },
      },
    },
  };

  return (
    <div className="h-64">
      <Line data={{ labels, datasets }} options={options} />
    </div>
  );
}
