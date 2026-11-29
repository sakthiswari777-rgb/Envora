import React, { useState } from 'react';
import { LocationConfig, MonitoredArea, SensorNode } from '../types/environmental';
import { 
  Activity, 
  CloudRain, 
  Waves, 
  Droplets, 
  Thermometer, 
  Wind, 
  Sliders, 
  RefreshCw, 
  Filter, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Radio, 
  Search 
} from 'lucide-react';

interface LiveMonitoringViewProps {
  currentLocation: LocationConfig;
  onRefreshData: () => void;
}

export const LiveMonitoringView: React.FC<LiveMonitoringViewProps> = ({
  currentLocation,
  onRefreshData,
}) => {
  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>('all');
  const [selectedNodeTypeFilter, setSelectedNodeTypeFilter] = useState<'all' | 'internal' | 'leaf'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Collect all nodes across all monitored areas
  const allNodes: SensorNode[] = currentLocation.monitoredAreas.flatMap((a) => a.nodes);

  // Filtered nodes
  const filteredNodes = allNodes.filter((node) => {
    if (selectedAreaFilter !== 'all' && node.areaId !== selectedAreaFilter) {
      return false;
    }
    if (selectedNodeTypeFilter !== 'all' && node.type !== selectedNodeTypeFilter) {
      return false;
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        node.id.toLowerCase().includes(q) ||
        node.name.toLowerCase().includes(q) ||
        node.areaName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Live Monitoring Summary Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                REAL-TIME TELEMETRY FEED
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Region: {currentLocation.name} Active Catchment Grid
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Live Environmental Sensor Stream
            </h2>
            <p className="text-xs text-slate-500">
              Telemetry streamed every 10 seconds via distributed LoRaWAN mesh gateways across {currentLocation.name}.
            </p>
          </div>

          <button
            onClick={onRefreshData}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Poll Telemetry Now</span>
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Node ID or Location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded bg-slate-50 border border-slate-300 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Area Filter */}
          <div>
            <select
              value={selectedAreaFilter}
              onChange={(e) => setSelectedAreaFilter(e.target.value)}
              className="w-full px-3 py-1.5 rounded bg-slate-50 border border-slate-300 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Catchment Areas ({currentLocation.monitoredAreas.length})</option>
              {currentLocation.monitoredAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>

          {/* Node Type Filter */}
          <div>
            <select
              value={selectedNodeTypeFilter}
              onChange={(e) => setSelectedNodeTypeFilter(e.target.value as any)}
              className="w-full px-3 py-1.5 rounded bg-slate-50 border border-slate-300 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Node Classes (Internal & Leaf)</option>
              <option value="internal">Internal Routers Only (Mesh Forwarders)</option>
              <option value="leaf">Leaf Sensors Only (Field Probes)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Area Inundation & River Level Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentLocation.monitoredAreas.map((area) => {
          const fillRatio = Math.min(100, Math.round((area.currentWaterLevelM / area.dangerWaterLevelM) * 100));
          const isCritical = area.overallRisk === 'Critical';

          return (
            <div key={area.id} className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">{area.name}</h3>
                  <span className="text-[11px] text-slate-500">{area.subRegion}</span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                    isCritical
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : area.overallRisk === 'High'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {area.overallRisk}
                </span>
              </div>

              {/* Water Level Danger Gauge */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Waves className="w-3.5 h-3.5 text-teal-600" />
                    Water Depth: <strong>{area.currentWaterLevelM}m</strong>
                  </span>
                  <span className="text-slate-400">Danger: {area.dangerWaterLevelM}m</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      fillRatio > 85 ? 'bg-rose-500' : fillRatio > 65 ? 'bg-amber-500' : 'bg-teal-500'
                    }`}
                    style={{ width: `${fillRatio}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Capacity: {fillRatio}% of Warning Crest</span>
                  <span className={fillRatio > 85 ? 'text-rose-600 font-bold' : ''}>
                    {fillRatio > 85 ? 'CRITICAL IMMINENT' : 'MONITORING'}
                  </span>
                </div>
              </div>

              {/* Sensor Summary in Area */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2 rounded text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Rainfall</span>
                  <span className="font-bold text-slate-800 font-mono">{area.rainfall24hMm}mm</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Soil Saturation</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {area.nodes[0]?.telemetry.soilMoisturePct || 80}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Active Nodes</span>
                  <span className="font-bold text-emerald-700 font-mono">8 / 8 Online</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Sensor Node Telemetry Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 text-sm">
            Node Telemetry Feed ({filteredNodes.length} reporting sensors)
          </h3>
          <span className="text-xs text-slate-500">
            Sampling Interval: 10s • Latency: &lt;25ms
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-4">Node ID & Type</th>
                <th className="py-2.5 px-3">Catchment Area</th>
                <th className="py-2.5 px-3">Rain Rate (mm/h)</th>
                <th className="py-2.5 px-3">Water Level (m)</th>
                <th className="py-2.5 px-3">Soil Moisture</th>
                <th className="py-2.5 px-3">Temp / Humidity</th>
                <th className="py-2.5 px-3">Wind Speed</th>
                <th className="py-2.5 px-3">RF Signal / Batt</th>
                <th className="py-2.5 px-3 text-right">Ping</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredNodes.map((node) => (
                <tr key={node.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 ${
                          node.type === 'internal' ? 'rotate-45 bg-indigo-500' : 'rounded-full bg-emerald-500'
                        }`}
                      />
                      <span className="font-mono font-semibold text-slate-900">{node.id}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 capitalize">{node.type} Node</span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800">{node.areaName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {node.lat.toFixed(4)}, {node.lng.toFixed(4)}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono font-medium text-blue-700">
                    {node.telemetry.rainfallMmPerHour} mm/h
                  </td>
                  <td className="py-3 px-3 font-mono font-medium text-teal-800">
                    {node.telemetry.waterLevelMeters} m
                    <span className="text-[10px] text-slate-400 block font-normal">
                      Crest: {node.telemetry.waterThresholdMeters}m
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono">
                    {node.telemetry.soilMoisturePct !== undefined ? (
                      <span
                        className={
                          node.telemetry.soilMoisturePct > 85 ? 'text-amber-700 font-bold' : 'text-slate-700'
                        }
                      >
                        {node.telemetry.soilMoisturePct}%
                      </span>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px]">
                    {node.telemetry.temperatureC}°C / {node.telemetry.humidityPct}%
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px]">
                    {node.telemetry.windSpeedKmh} km/h
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px]">
                    <div className="text-emerald-700 font-bold">{node.batteryLevel}%</div>
                    <div className="text-slate-400 text-[10px]">{node.signalStrength} dBm</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-500 text-[11px]">
                    {node.lastPingSecsAgo}s ago
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
