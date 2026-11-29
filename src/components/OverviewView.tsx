import React from 'react';
import { LocationConfig, MonitoredArea } from '../types/environmental';
import { 
  CloudRain, 
  Droplets, 
  Waves, 
  AlertTriangle, 
  Radio, 
  ArrowUpRight, 
  ShieldAlert, 
  MapPin, 
  CheckCircle2, 
  Cpu, 
  Wind,
  Layers,
  Thermometer
} from 'lucide-react';
import { NavTabId } from './Navigation';

interface OverviewViewProps {
  currentLocation: LocationConfig;
  onNavigateTab: (tab: NavTabId) => void;
  onSelectAreaForMap: (areaId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  currentLocation,
  onNavigateTab,
  onSelectAreaForMap,
}) => {
  const criticalAreas = currentLocation.monitoredAreas.filter((a) => a.overallRisk === 'Critical');
  const highAreas = currentLocation.monitoredAreas.filter((a) => a.overallRisk === 'High');
  const topAlert = currentLocation.alerts[0];

  return (
    <div className="space-y-6">
      {/* 1. Project Introduction & Environmental Context (Exact required text) */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                ACTIVE DEPLOYMENT
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Regional Sensor Grid: {currentLocation.name}, {currentLocation.state}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              TerraWatch Environmental Intelligence: {currentLocation.name}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Current Status:</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              {currentLocation.metricsSummary.monsoonStatus}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
          <div className="p-3.5 bg-slate-50 rounded-md border border-slate-200/80">
            <span className="font-semibold text-slate-900 block mb-1">Platform Architecture</span>
            <p className="leading-relaxed text-slate-650">
              TerraWatch is an environmental monitoring platform that combines live sensor data, geospatial mapping, risk analysis, and alerts to help identify environmental threats early.
            </p>
          </div>
          <div className="p-3.5 bg-slate-50 rounded-md border border-slate-200/80">
            <span className="font-semibold text-slate-900 block mb-1">Regional Scope ({currentLocation.name})</span>
            <p className="leading-relaxed text-slate-650">
              {currentLocation.shortDescription}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Key Environmental Telemetry Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Metric 1: 24h Rainfall */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">24h Rainfall</span>
            <CloudRain className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {currentLocation.metricsSummary.avgRainfall24hMm}
            <span className="text-xs font-normal text-slate-500 ml-1">mm</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Peak: {(currentLocation.metricsSummary.avgRainfall24hMm * 1.3).toFixed(0)}mm</span>
            <span className="text-blue-600 font-medium">Elevated</span>
          </div>
        </div>

        {/* Metric 2: Max Water Rise */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Max Water Level</span>
            <Waves className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            +{currentLocation.metricsSummary.maxWaterLevelRiseM}
            <span className="text-xs font-normal text-slate-500 ml-1">m</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Danger: 4.20m</span>
            <span className="text-amber-600 font-medium">Near Crest</span>
          </div>
        </div>

        {/* Metric 3: Active Sensors */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Sensor Grid</span>
            <Cpu className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {currentLocation.metricsSummary.activeSensors}
            <span className="text-xs font-normal text-slate-500 ml-1">/ {currentLocation.metricsSummary.totalSensors}</span>
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            100% Online
          </div>
        </div>

        {/* Metric 4: Soil Saturation / Moisture */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Soil Moisture</span>
            <Droplets className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {currentLocation.metricsSummary.soilMoistureAvg || 82}
            <span className="text-xs font-normal text-slate-500 ml-1">%</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            <span className="text-amber-700 font-medium">High Saturation</span>
          </div>
        </div>

        {/* Metric 5: Tide / Coastal Gauge */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Coastal / Surge</span>
            <Wind className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-base font-bold text-slate-900 truncate mt-1">
            {currentLocation.metricsSummary.tideStatus?.split(' ')[0] || 'Tidal Watch'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 truncate" title={currentLocation.metricsSummary.tideStatus}>
            {currentLocation.metricsSummary.tideStatus || 'Normal cycle'}
          </div>
        </div>

        {/* Metric 6: High Risk Zones */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Alert Zones</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600 font-mono">
            {criticalAreas.length + highAreas.length}
            <span className="text-xs font-normal text-slate-500 ml-1">/ {currentLocation.monitoredAreas.length}</span>
          </div>
          <div className="text-[11px] text-rose-700 font-medium mt-1">
            {criticalAreas.length} Critical Level
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard 2-Column Split: Active Risk Intelligence + Monitored Areas Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Monitored Areas Status Table & Quick Map Jump (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  Monitored Environmental Zones ({currentLocation.name})
                </h3>
                <p className="text-xs text-slate-500">
                  Each zone operates 4 Internal Nodes + 4 Leaf Nodes with overlapping 1 km sensor coverage.
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('geospatial-maps')}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                <span>Full Map</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">Area & Category</th>
                    <th className="py-2.5 px-3">Primary Threat</th>
                    <th className="py-2.5 px-3">Water Level</th>
                    <th className="py-2.5 px-3">24h Rain</th>
                    <th className="py-2.5 px-3">Risk Level</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {currentLocation.monitoredAreas.map((area) => (
                    <tr key={area.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{area.name}</div>
                        <div className="text-[11px] text-slate-500">{area.subRegion}</div>
                      </td>
                      <td className="py-3 px-3 max-w-[180px]">
                        <span className="text-[11px] text-slate-600 line-clamp-1" title={area.primaryThreat}>
                          {area.primaryThreat}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-medium">
                        {area.currentWaterLevelM}m
                        <span className="text-[10px] text-slate-400 block font-normal">
                          Max: {area.dangerWaterLevelM}m
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        {area.rainfall24hMm} mm
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            area.overallRisk === 'Critical'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : area.overallRisk === 'High'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {area.overallRisk}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            onSelectAreaForMap(area.id);
                            onNavigateTab('geospatial-maps');
                          }}
                          className="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 text-[11px] font-medium transition-colors"
                        >
                          Inspect Nodes
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Network Topology Summary Box */}
          <div className="bg-slate-900 text-slate-100 rounded-lg p-4 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center border border-slate-700">
                <Radio className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-white">Hierarchical Sensor Hopping Network</h4>
                <p className="text-xs text-slate-400">
                  {currentLocation.monitoredAreas.length * 4} Internal Routers + {currentLocation.monitoredAreas.length * 4} Leaf Sensors reporting live.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigateTab('network-topology')}
              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors flex items-center gap-1.5"
            >
              <span>View Network Topology</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Live Alert Feed & Location Risk Breakdown (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Top Priority Alerts Box */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <h3 className="font-semibold text-sm text-slate-900">Active Operational Alerts</h3>
              </div>
              <button
                onClick={() => onNavigateTab('alerts')}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                View All ({currentLocation.alerts.length})
              </button>
            </div>

            <div className="space-y-3">
              {currentLocation.alerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-md border text-xs ${
                    alert.severity === 'Critical'
                      ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                      : alert.severity === 'Warning'
                      ? 'bg-amber-50/60 border-amber-200 text-amber-900'
                      : 'bg-blue-50/60 border-blue-200 text-blue-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold mb-1">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          alert.severity === 'Critical'
                            ? 'bg-rose-600'
                            : alert.severity === 'Warning'
                            ? 'bg-amber-600'
                            : 'bg-blue-600'
                        }`}
                      />
                      {alert.headline}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{alert.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed mb-2">
                    {alert.detail}
                  </p>
                  <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-200/60">
                    <span className="font-medium text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {alert.locationArea}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{alert.code}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Location-Specific Risk Intelligence Meter */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
              <h3 className="font-semibold text-sm text-slate-900">
                Risk Intelligence Summary: {currentLocation.name}
              </h3>
              <button
                onClick={() => onNavigateTab('risk-intelligence')}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                Detailed Analysis
              </button>
            </div>

            <div className="space-y-3">
              {currentLocation.riskProfiles.map((risk) => (
                <div key={risk.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{risk.category}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 font-mono">{risk.score}/100</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-bold uppercase ${
                          risk.level === 'Critical'
                            ? 'bg-rose-100 text-rose-700'
                            : risk.level === 'High'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {risk.level}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        risk.level === 'Critical'
                          ? 'bg-rose-500'
                          : risk.level === 'High'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${risk.score}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-500 line-clamp-1">
                    {risk.keyIndicator}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
