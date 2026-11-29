import React, { useState } from 'react';
import { LocationConfig } from '../types/environmental';
import { 
  BarChart3, 
  TrendingUp, 
  CloudRain, 
  Waves, 
  ShieldAlert, 
  Activity, 
  Download, 
  Calendar 
} from 'lucide-react';

interface AnalyticsViewProps {
  currentLocation: LocationConfig;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  currentLocation,
}) => {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const analytics = currentLocation.analyticsData;

  // Max value calculations for SVG chart scaling
  const maxRainfall = Math.max(...analytics.rainfallSeries, 10);
  const maxWaterLevel = Math.max(...analytics.waterLevelSeries, 1);
  const maxRisk = 100;

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                STATISTICAL INTELLIGENCE
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Catchment Hydro-Meteorological Analytics: {currentLocation.name}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Rainfall, River Crest & Risk Trend Analysis
            </h2>
            <p className="text-xs text-slate-500">
              Correlated telemetry over 24-hour observation windows across {currentLocation.name}'s monitoring network.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-md text-xs font-medium">
            <button
              onClick={() => setTimeRange('24h')}
              className={`px-3 py-1.5 rounded transition-colors ${
                timeRange === '24h' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Last 24 Hours
            </button>
            <button
              onClick={() => setTimeRange('7d')}
              className={`px-3 py-1.5 rounded transition-colors ${
                timeRange === '7d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7-Day Run
            </button>
            <button
              onClick={() => setTimeRange('30d')}
              className={`px-3 py-1.5 rounded transition-colors ${
                timeRange === '30d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Seasonal 30D
            </button>
          </div>
        </div>

        {/* 3 Metric Quick Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
            <span className="text-slate-500 block">Peak Recorded Rain Influx</span>
            <span className="text-xl font-bold font-mono text-blue-700">
              {Math.max(...analytics.rainfallSeries)} mm
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Coincided with offshore squall convergence
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
            <span className="text-slate-500 block">Peak Gauge Water Level</span>
            <span className="text-xl font-bold font-mono text-teal-800">
              {Math.max(...analytics.waterLevelSeries)} m
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Warning threshold crest reached
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
            <span className="text-slate-500 block">Average Risk Severity</span>
            <span className="text-xl font-bold font-mono text-amber-700">
              {Math.round(
                analytics.riskIndexSeries.reduce((a, b) => a + b, 0) /
                  analytics.riskIndexSeries.length
              )} / 100
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              High sustained vulnerability rating
            </span>
          </div>
        </div>
      </div>

      {/* 2-Column Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Rainfall vs Water Level Hydrograph */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-blue-600" />
              <h3 className="font-semibold text-slate-900 text-sm">
                Catchment Hydrograph: Cumulative Rainfall vs Gauge Depth
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-blue-700 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Rain (mm)
              </span>
              <span className="flex items-center gap-1 text-teal-700 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Depth (m)
              </span>
            </div>
          </div>

          {/* SVG Bar & Line Hydrograph */}
          <div className="h-64 w-full">
            <svg viewBox="0 0 500 240" className="w-full h-full select-none">
              {/* Horizontal Grid lines */}
              {[0, 60, 120, 180].map((y) => (
                <line
                  key={y}
                  x1="30"
                  y1={y + 20}
                  x2="480"
                  y2={y + 20}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                />
              ))}

              {/* Rainfall Bars */}
              {analytics.rainfallSeries.map((val, idx) => {
                const barWidth = 26;
                const x = 50 + idx * 54;
                const barHeight = (val / maxRainfall) * 160;
                const y = 200 - barHeight;

                return (
                  <g key={`bar-${idx}`}>
                    <rect
                      x={x - barWidth / 2}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="3"
                      fill="#3b82f6"
                      opacity="0.8"
                    />
                    <text
                      x={x}
                      y={y - 5}
                      textAnchor="middle"
                      fill="#1e40af"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Water Level Line Overlay */}
              <polyline
                fill="none"
                stroke="#0d9488"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={analytics.waterLevelSeries
                  .map((val, idx) => {
                    const x = 50 + idx * 54;
                    const y = 200 - (val / (maxWaterLevel * 1.2)) * 160;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />

              {/* Water Level Points */}
              {analytics.waterLevelSeries.map((val, idx) => {
                const x = 50 + idx * 54;
                const y = 200 - (val / (maxWaterLevel * 1.2)) * 160;
                return (
                  <circle
                    key={`dot-${idx}`}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#ffffff"
                    stroke="#0d9488"
                    strokeWidth="2.5"
                  />
                );
              })}

              {/* X-axis labels */}
              {analytics.timestamps.map((t, idx) => (
                <text
                  key={`label-${idx}`}
                  x={50 + idx * 54}
                  y="225"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {t}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Chart 2: Composite Environmental Risk Trend */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <h3 className="font-semibold text-slate-900 text-sm">
                Environmental Risk Severity Index (0 - 100)
              </h3>
            </div>
            <span className="text-xs text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              High Warning Band (&gt;65)
            </span>
          </div>

          <div className="h-64 w-full">
            <svg viewBox="0 0 500 240" className="w-full h-full select-none">
              {/* Threshold Band */}
              <rect x="30" y="40" width="450" height="60" fill="#fef2f2" opacity="0.6" />
              <line x1="30" y1="40" x2="480" y2="40" stroke="#f87171" strokeWidth="1" strokeDasharray="3 3" />
              <text x="40" y="34" fill="#ef4444" fontSize="9" fontWeight="bold">
                CRITICAL THRESHOLD (80)
              </text>

              {/* Horizontal Grid */}
              {[40, 100, 160].map((y) => (
                <line key={y} x1="30" y1={y} x2="480" y2={y} stroke="#f1f5f9" strokeWidth="1" />
              ))}

              {/* Area under curve */}
              <polygon
                fill="#f59e0b"
                fillOpacity="0.12"
                points={`50,200 ${analytics.riskIndexSeries
                  .map((val, idx) => {
                    const x = 50 + idx * 54;
                    const y = 200 - (val / 100) * 160;
                    return `${x},${y}`;
                  })
                  .join(' ')} ${50 + (analytics.riskIndexSeries.length - 1) * 54},200`}
              />

              {/* Risk Trend Line */}
              <polyline
                fill="none"
                stroke="#d97706"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={analytics.riskIndexSeries
                  .map((val, idx) => {
                    const x = 50 + idx * 54;
                    const y = 200 - (val / 100) * 160;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />

              {analytics.riskIndexSeries.map((val, idx) => {
                const x = 50 + idx * 54;
                const y = 200 - (val / 100) * 160;
                return (
                  <circle
                    key={`risk-dot-${idx}`}
                    cx={x}
                    cy={y}
                    r="4"
                    fill={val > 80 ? '#ef4444' : '#d97706'}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                );
              })}

              {analytics.timestamps.map((t, idx) => (
                <text
                  key={`time-label-${idx}`}
                  x={50 + idx * 54}
                  y="225"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {t}
                </text>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Alert Frequency Distribution by Catchment Area */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <h3 className="font-semibold text-slate-900 text-sm mb-4">
          Alert Frequency Distribution by Monitored Catchment ({currentLocation.name})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {analytics.alertDistribution.map((item, idx) => (
            <div key={idx} className="p-3 bg-slate-50 rounded-md border border-slate-200 text-center">
              <span className="text-xs text-slate-600 font-medium block truncate" title={item.name}>
                {item.name}
              </span>
              <span className="text-2xl font-bold font-mono text-slate-900 mt-1 block">
                {item.count}
              </span>
              <span className="text-[10px] text-slate-500 uppercase tracking-wide">
                Incidents Logged
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
