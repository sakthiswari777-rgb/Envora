import React, { useState, useMemo } from 'react';
import { LocationConfig, MonitoredArea, SensorNode } from '../types/environmental';
import { 
  Layers, 
  MapPin, 
  Radio, 
  Cpu, 
  Activity, 
  BatteryCharging, 
  Wifi, 
  Clock, 
  Eye, 
  EyeOff, 
  Maximize2, 
  Compass, 
  Droplets, 
  CloudRain, 
  Waves,
  X,
  Share2,
  Sliders
} from 'lucide-react';

interface GeospatialMapViewProps {
  currentLocation: LocationConfig;
  selectedAreaId?: string;
  onSelectArea: (areaId: string) => void;
}

export const GeospatialMapView: React.FC<GeospatialMapViewProps> = ({
  currentLocation,
  selectedAreaId,
  onSelectArea,
}) => {
  const [selectedNode, setSelectedNode] = useState<SensorNode | null>(null);
  const [showInternalNodes, setShowInternalNodes] = useState(true);
  const [showLeafNodes, setShowLeafNodes] = useState(true);
  const [showCoverageCircles, setShowCoverageCircles] = useState(true);
  const [showHoppingLinks, setShowHoppingLinks] = useState(true);
  const [showHydrologyLayer, setShowHydrologyLayer] = useState(true);
  const [activeAreaFilter, setActiveAreaFilter] = useState<string>(selectedAreaId || 'all');

  // Filtered areas
  const displayedAreas = useMemo(() => {
    if (activeAreaFilter === 'all') {
      return currentLocation.monitoredAreas;
    }
    return currentLocation.monitoredAreas.filter((a) => a.id === activeAreaFilter);
  }, [currentLocation, activeAreaFilter]);

  // Compute map bounding box for accurate projection into SVG coordinates
  const bounds = useMemo(() => {
    let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    currentLocation.monitoredAreas.forEach((area) => {
      area.nodes.forEach((node) => {
        if (node.lat < minLat) minLat = node.lat;
        if (node.lat > maxLat) maxLat = node.lat;
        if (node.lng < minLng) minLng = node.lng;
        if (node.lng > maxLng) maxLng = node.lng;
      });
    });

    // Add 15% padding so coverage circles are completely visible
    const latSpan = maxLat - minLat || 0.05;
    const lngSpan = maxLng - minLng || 0.05;
    return {
      minLat: minLat - latSpan * 0.18,
      maxLat: maxLat + latSpan * 0.18,
      minLng: minLng - lngSpan * 0.18,
      maxLng: maxLng + lngSpan * 0.18,
    };
  }, [currentLocation]);

  // Convert geographic coordinates to SVG viewport (1000 x 650)
  const project = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 960 + 20;
    // Invert Y because latitude increases upwards
    const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * 580 + 35;
    return { x, y };
  };

  // Convert 1 km radius to SVG pixels scale (~0.009 deg ≈ 1km)
  const oneKmSvgRadius = useMemo(() => {
    const p1 = project(bounds.minLat, bounds.minLng);
    const p2 = project(bounds.minLat + 0.009, bounds.minLng + 0.009);
    const dx = Math.abs(p2.x - p1.x);
    const dy = Math.abs(p2.y - p1.y);
    return Math.max(28, Math.min(65, (dx + dy) / 2));
  }, [bounds]);

  return (
    <div className="space-y-4">
      {/* Map Control Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-600" />
            Regional Focus:
          </span>
          <select
            value={activeAreaFilter}
            onChange={(e) => {
              setActiveAreaFilter(e.target.value);
              if (e.target.value !== 'all') {
                onSelectArea(e.target.value);
              }
            }}
            className="px-2.5 py-1.5 rounded bg-slate-50 border border-slate-300 font-medium text-slate-800 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="all">All Monitored Areas ({currentLocation.monitoredAreas.length} Areas)</option>
            {currentLocation.monitoredAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name} ({area.overallRisk})
              </option>
            ))}
          </select>
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowInternalNodes(!showInternalNodes)}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-colors ${
              showInternalNodes
                ? 'bg-indigo-50 border-indigo-300 text-indigo-800 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-xs rotate-45 bg-indigo-600 inline-block" />
            Internal Nodes (4/area)
          </button>

          <button
            onClick={() => setShowLeafNodes(!showLeafNodes)}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-colors ${
              showLeafNodes
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
            Leaf Nodes (4/area)
          </button>

          <button
            onClick={() => setShowCoverageCircles(!showCoverageCircles)}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-colors ${
              showCoverageCircles
                ? 'bg-teal-50 border-teal-300 text-teal-800 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-teal-600" />
            1 km Overlapping Coverage
          </button>

          <button
            onClick={() => setShowHoppingLinks(!showHoppingLinks)}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-colors ${
              showHoppingLinks
                ? 'bg-amber-50 border-amber-300 text-amber-800 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-600" />
            Hopping Links
          </button>
        </div>
      </div>

      {/* Main Map Container */}
      <div className="relative bg-slate-950 rounded-lg border border-slate-800 overflow-hidden shadow-md">
        {/* Map Legend Overlay */}
        <div className="absolute top-3 left-3 z-20 bg-slate-900/90 backdrop-blur-xs p-3 rounded-md border border-slate-800 text-[11px] text-slate-300 space-y-1.5 max-w-xs pointer-events-auto">
          <div className="font-semibold text-slate-100 flex items-center justify-between border-b border-slate-800 pb-1">
            <span>{currentLocation.name} Environmental Grid</span>
            <span className="text-[10px] text-emerald-400 font-mono">1 km Node Mesh</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-indigo-500 rotate-45 flex items-center justify-center text-[7px] text-white font-bold">
              I
            </span>
            <span><strong>Internal Node:</strong> High-bandwidth Relay / Mesh Gateway</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 flex items-center justify-center text-[7px] text-white font-bold">
              L
            </span>
            <span><strong>Leaf Node:</strong> Pluviometer / Gauge Field Sensor</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-2 border border-dashed border-amber-400/80 rounded-xs" />
            <span><strong>Hopping Path:</strong> Leaf → Internal → Gateway</span>
          </div>
          <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
            Circles indicate overlapping ~1 km monitoring range without detection gaps.
          </div>
        </div>

        {/* Coordinates Watermark */}
        <div className="absolute bottom-3 left-3 z-20 font-mono text-[10px] text-slate-400 bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
          Center: {currentLocation.centerCoordinates.lat.toFixed(4)}°N, {currentLocation.centerCoordinates.lng.toFixed(4)}°E | Projection: WGS84 / Local Grid
        </div>

        {/* SVG Interactive Map Area */}
        <svg
          viewBox="0 0 1000 650"
          className="w-full h-[520px] sm:h-[620px] select-none block bg-radial from-slate-900 via-slate-950 to-black"
        >
          <defs>
            {/* Grid Pattern */}
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" strokeOpacity="0.4" />
            </pattern>
            {/* Gradients for coverage circles */}
            <radialGradient id="internalCoverageGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.30" />
              <stop offset="70%" stopColor="#4f46e5" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#4338ca" stopOpacity="0.02" />
            </radialGradient>
            <radialGradient id="leafCoverageGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
              <stop offset="70%" stopColor="#059669" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.02" />
            </radialGradient>
            <radialGradient id="dangerZoneGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.35" />
              <stop offset="85%" stopColor="#b91c1c" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#991b1b" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* Background Grid */}
          <rect width="1000" height="650" fill="url(#grid)" />

          {/* Hydrology & Topographic Contours (Subtle realistic geography lines) */}
          {showHydrologyLayer && (
            <g opacity="0.35">
              {/* Regional waterways / coastline simulation */}
              <path
                d={
                  currentLocation.id === 'mumbai'
                    ? "M 120,620 Q 240,480 320,380 T 520,240 T 780,120"
                    : currentLocation.id === 'kerala'
                    ? "M 200,600 Q 320,440 380,320 T 540,160"
                    : "M 880,620 Q 820,400 800,220 T 780,40"
                }
                fill="none"
                stroke="#0284c7"
                strokeWidth="6"
                strokeOpacity="0.4"
                strokeLinecap="round"
              />
              <path
                d={
                  currentLocation.id === 'mumbai'
                    ? "M 180,600 Q 310,430 460,330 T 640,180"
                    : currentLocation.id === 'kerala'
                    ? "M 420,580 Q 560,400 620,260"
                    : "M 400,320 Q 600,310 820,340"
                }
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeOpacity="0.35"
                strokeDasharray="4 3"
              />
            </g>
          )}

          {/* Area Hull Boundaries & Center Markers */}
          {displayedAreas.map((area) => {
            const center = project(area.centerLat, area.centerLng);
            return (
              <g key={`area-center-${area.id}`}>
                {/* Area subtle boundary glow */}
                <circle
                  cx={center.x}
                  cy={center.y}
                  r={oneKmSvgRadius * 2.2}
                  fill={area.overallRisk === 'Critical' ? 'url(#dangerZoneGrad)' : 'none'}
                  stroke={
                    area.overallRisk === 'Critical'
                      ? '#ef4444'
                      : area.overallRisk === 'High'
                      ? '#f59e0b'
                      : '#10b981'
                  }
                  strokeWidth="1"
                  strokeDasharray="6 4"
                  strokeOpacity="0.4"
                />

                {/* Area Label Tag */}
                <g transform={`translate(${center.x}, ${center.y - oneKmSvgRadius * 2.1})`}>
                  <rect
                    x="-90"
                    y="-18"
                    width="180"
                    height="20"
                    rx="3"
                    fill="#0f172a"
                    fillOpacity="0.85"
                    stroke="#334155"
                    strokeWidth="0.8"
                  />
                  <text
                    x="0"
                    y="-5"
                    textAnchor="middle"
                    fill="#f1f5f9"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="system-ui, sans-serif"
                  >
                    {area.name}
                  </text>
                </g>
              </g>
            );
          })}

          {/* 1 KM Overlapping Coverage Circles for Internal & Leaf Nodes */}
          {showCoverageCircles && (
            <g id="coverage-circles">
              {displayedAreas.map((area) =>
                area.nodes.map((node) => {
                  if (node.type === 'internal' && !showInternalNodes) return null;
                  if (node.type === 'leaf' && !showLeafNodes) return null;

                  const pt = project(node.lat, node.lng);
                  const isSelected = selectedNode?.id === node.id;

                  return (
                    <circle
                      key={`coverage-${node.id}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={oneKmSvgRadius * (node.type === 'internal' ? 1.08 : 0.96)}
                      fill={node.type === 'internal' ? 'url(#internalCoverageGrad)' : 'url(#leafCoverageGrad)'}
                      stroke={node.type === 'internal' ? '#818cf8' : '#34d399'}
                      strokeWidth={isSelected ? 1.8 : 0.75}
                      strokeOpacity={isSelected ? 0.9 : 0.4}
                      strokeDasharray={node.type === 'internal' ? undefined : '3 2'}
                    />
                  );
                })
              )}
            </g>
          )}

          {/* Hopping Paths between Leaf Nodes and Internal Nodes */}
          {showHoppingLinks && (
            <g id="hopping-links">
              {displayedAreas.map((area) => {
                // Find internal nodes map
                const internalMap = new Map<string, SensorNode>();
                area.nodes.forEach((n) => {
                  if (n.type === 'internal') internalMap.set(n.id, n);
                });

                return (
                  <g key={`hopping-group-${area.id}`}>
                    {/* Inter-internal mesh links */}
                    {area.nodes
                      .filter((n) => n.type === 'internal' && n.parentHopNodeId)
                      .map((node) => {
                        const parent = internalMap.get(node.parentHopNodeId!);
                        if (!parent) return null;
                        const p1 = project(node.lat, node.lng);
                        const p2 = project(parent.lat, parent.lng);
                        return (
                          <line
                            key={`inter-hop-${node.id}-${parent.id}`}
                            x1={p1.x}
                            y1={p1.y}
                            x2={p2.x}
                            y2={p2.y}
                            stroke="#6366f1"
                            strokeWidth="1.5"
                            strokeOpacity="0.7"
                          />
                        );
                      })}

                    {/* Leaf to Internal hopping links */}
                    {area.nodes
                      .filter((n) => n.type === 'leaf')
                      .map((node) => {
                        const parent = internalMap.get(node.parentHopNodeId || '');
                        if (!parent) return null;
                        const p1 = project(node.lat, node.lng);
                        const p2 = project(parent.lat, parent.lng);
                        return (
                          <g key={`hop-${node.id}-${parent.id}`}>
                            <line
                              x1={p1.x}
                              y1={p1.y}
                              x2={p2.x}
                              y2={p2.y}
                              stroke="#f59e0b"
                              strokeWidth="1.2"
                              strokeDasharray="4 3"
                              strokeOpacity="0.65"
                            />
                            {/* Animated telemetry packet dot */}
                            <circle
                              cx={(p1.x * 2 + p2.x) / 3}
                              cy={(p1.y * 2 + p2.y) / 3}
                              r="2"
                              fill="#f59e0b"
                              opacity="0.8"
                            />
                          </g>
                        );
                      })}
                  </g>
                );
              })}
            </g>
          )}

          {/* Node Visual Markers: Internal Nodes (Diamonds) & Leaf Nodes (Circles) */}
          <g id="node-markers">
            {displayedAreas.map((area) =>
              area.nodes.map((node) => {
                if (node.type === 'internal' && !showInternalNodes) return null;
                if (node.type === 'leaf' && !showLeafNodes) return null;

                const pt = project(node.lat, node.lng);
                const isSelected = selectedNode?.id === node.id;
                const isInternal = node.type === 'internal';

                return (
                  <g
                    key={`marker-${node.id}`}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer group"
                  >
                    {/* Hover hit target */}
                    <circle r="16" fill="transparent" />

                    {/* Selection halo */}
                    {isSelected && (
                      <circle
                        r="14"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeDasharray="4 2"
                      />
                    )}

                    {isInternal ? (
                      /* Internal Node Marker: Diamond Shape with Inner Core */
                      <g>
                        <rect
                          x="-7"
                          y="-7"
                          width="14"
                          height="14"
                          transform="rotate(45)"
                          fill="#4338ca"
                          stroke="#a5b4fc"
                          strokeWidth="1.5"
                        />
                        <circle r="3" fill="#ffffff" />
                      </g>
                    ) : (
                      /* Leaf Node Marker: Circular Pin with Sensor Dot */
                      <g>
                        <circle
                          r="5.5"
                          fill="#059669"
                          stroke="#6ee7b7"
                          strokeWidth="1.5"
                        />
                        <circle r="2" fill="#ffffff" />
                      </g>
                    )}

                    {/* Node Short Label */}
                    <text
                      y="14"
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="7.5"
                      fontFamily="monospace"
                      className="group-hover:fill-white font-bold"
                    >
                      {node.id.split('-').slice(1).join('-')}
                    </text>
                  </g>
                );
              })
            )}
          </g>
        </svg>

        {/* Selected Node Telemetry Inspector Drawer (Floating overlay) */}
        {selectedNode && (
          <div className="absolute bottom-4 right-4 z-30 w-80 sm:w-96 bg-slate-900/95 backdrop-blur-md rounded-lg border border-slate-700 p-4 text-slate-100 shadow-2xl animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 ${
                    selectedNode.type === 'internal' ? 'rotate-45 bg-indigo-500' : 'rounded-full bg-emerald-500'
                  }`}
                />
                <div>
                  <h4 className="font-bold text-sm text-white font-mono">{selectedNode.id}</h4>
                  <span className="text-[10px] text-slate-400 capitalize">
                    {selectedNode.type} Node • {selectedNode.areaName}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2.5 rounded border border-slate-800 font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <CloudRain className="w-3 h-3 text-blue-400" /> Rain Rate:
                  </span>
                  <span className="font-bold text-slate-100 text-sm">
                    {selectedNode.telemetry.rainfallMmPerHour} mm/h
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Waves className="w-3 h-3 text-teal-400" /> Water Level:
                  </span>
                  <span className="font-bold text-slate-100 text-sm">
                    {selectedNode.telemetry.waterLevelMeters} m
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-amber-400" /> Soil Saturation:
                  </span>
                  <span className="font-bold text-slate-100 text-sm">
                    {selectedNode.telemetry.soilMoisturePct || 78}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Activity className="w-3 h-3 text-indigo-400" /> Discharge:
                  </span>
                  <span className="font-bold text-slate-100 text-sm">
                    {selectedNode.telemetry.drainDischargeCusecs} cusec
                  </span>
                </div>
              </div>

              {/* Hardware & Mesh Network Stats */}
              <div className="space-y-1.5 text-[11px] text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" /> Solar Battery:
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">{selectedNode.batteryLevel}% (3.92V)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Wifi className="w-3.5 h-3.5 text-sky-400" /> Signal Strength:
                  </span>
                  <span className="font-mono">{selectedNode.signalStrength} dBm (Good)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Radio className="w-3.5 h-3.5 text-amber-400" /> Mesh Hop Sequence:
                  </span>
                  <span className="font-mono text-amber-300">
                    {selectedNode.type === 'leaf'
                      ? `${selectedNode.id} → ${selectedNode.parentHopNodeId} → Gateway`
                      : `${selectedNode.id} → Sub-Gateway (Hop ${selectedNode.hopsToGateway})`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" /> Last Ping:
                  </span>
                  <span className="font-mono text-slate-400">{selectedNode.lastPingSecsAgo}s ago</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Area Quick Selector Pills below map */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-slate-500 font-medium whitespace-nowrap">Focus Monitored Area:</span>
        <button
          onClick={() => {
            setActiveAreaFilter('all');
            setSelectedNode(null);
          }}
          className={`px-2.5 py-1 rounded font-medium whitespace-nowrap transition-colors ${
            activeAreaFilter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Entire Region
        </button>
        {currentLocation.monitoredAreas.map((area) => (
          <button
            key={area.id}
            onClick={() => {
              setActiveAreaFilter(area.id);
              onSelectArea(area.id);
              // select the first internal node of this area
              setSelectedNode(area.nodes[0]);
            }}
            className={`px-2.5 py-1 rounded font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
              activeAreaFilter === area.id
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>{area.name}</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                area.overallRisk === 'Critical'
                  ? 'bg-rose-400'
                  : area.overallRisk === 'High'
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};
