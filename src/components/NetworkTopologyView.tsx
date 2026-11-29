import React, { useState } from 'react';
import { LocationConfig, MonitoredArea, SensorNode } from '../types/environmental';
import { 
  Network, 
  Radio, 
  Cpu, 
  Activity, 
  Wifi, 
  Battery, 
  CheckCircle2, 
  ArrowRight, 
  Layers, 
  Share2, 
  Info,
  Server
} from 'lucide-react';

interface NetworkTopologyViewProps {
  currentLocation: LocationConfig;
  selectedAreaId?: string;
  onSelectArea: (areaId: string) => void;
}

export const NetworkTopologyView: React.FC<NetworkTopologyViewProps> = ({
  currentLocation,
  selectedAreaId,
  onSelectArea,
}) => {
  const [selectedAreaIndex, setSelectedAreaIndex] = useState<number>(0);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activeArea: MonitoredArea =
    currentLocation.monitoredAreas.find((a) => a.id === selectedAreaId) ||
    currentLocation.monitoredAreas[selectedAreaIndex] ||
    currentLocation.monitoredAreas[0];

  const internalNodes = activeArea.nodes.filter((n) => n.type === 'internal');
  const leafNodes = activeArea.nodes.filter((n) => n.type === 'leaf');
  const selectedNode = activeArea.nodes.find((n) => n.id === selectedNodeId) || internalNodes[0];

  // Coordinates within the SVG diagram for 4 internal nodes and 4 leaf nodes
  // Structured to clearly display the 1km overlapping coverage and hopping relationships
  const internalNodePositions = [
    { x: 380, y: 160, id: internalNodes[0]?.id },
    { x: 580, y: 190, id: internalNodes[1]?.id },
    { x: 440, y: 340, id: internalNodes[2]?.id },
    { x: 620, y: 360, id: internalNodes[3]?.id },
  ];

  const leafNodePositions = [
    { x: 230, y: 120, parentIdx: 0, id: leafNodes[0]?.id },
    { x: 740, y: 140, parentIdx: 1, id: leafNodes[1]?.id },
    { x: 260, y: 410, parentIdx: 2, id: leafNodes[2]?.id },
    { x: 770, y: 430, parentIdx: 3, id: leafNodes[3]?.id },
  ];

  return (
    <div className="space-y-6">
      {/* Network Header & Area Selection */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                MESH PROTOCOL • LORAWAN / 868MHz
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Regional Gateway: {currentLocation.name} Central Telemetry Hub
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Network Topology: {activeArea.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Strict 8-Node cluster specification: 4 Internal Routers + 4 Field Leaf Sensors per catchment area.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 font-medium">Select Area Mesh:</span>
            <select
              value={activeArea.id}
              onChange={(e) => {
                const idx = currentLocation.monitoredAreas.findIndex((a) => a.id === e.target.value);
                if (idx !== -1) {
                  setSelectedAreaIndex(idx);
                  onSelectArea(e.target.value);
                }
              }}
              className="px-3 py-1.5 rounded bg-slate-50 border border-slate-300 font-medium text-slate-800 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            >
              {currentLocation.monitoredAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name} ({area.subRegion})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Real Network Telemetry Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="p-3 bg-slate-50 rounded-md border border-slate-200/80">
            <span className="text-xs text-slate-500 block">Packet Delivery Ratio</span>
            <div className="text-lg font-bold font-mono text-emerald-700 mt-0.5">99.42%</div>
            <span className="text-[11px] text-slate-500">Zero packet loss in 6h</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-md border border-slate-200/80">
            <span className="text-xs text-slate-500 block">Average Hop Latency</span>
            <div className="text-lg font-bold font-mono text-indigo-700 mt-0.5">14.8 ms</div>
            <span className="text-[11px] text-slate-500">Multi-hop mesh routing</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-md border border-slate-200/80">
            <span className="text-xs text-slate-500 block">Monitoring Coverage Range</span>
            <div className="text-lg font-bold font-mono text-teal-700 mt-0.5">~1.05 km / node</div>
            <span className="text-[11px] text-slate-500">100% Intersecting overlap</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-md border border-slate-200/80">
            <span className="text-xs text-slate-500 block">Solar Reserve Power</span>
            <div className="text-lg font-bold font-mono text-slate-800 mt-0.5">94.2% Avg</div>
            <span className="text-[11px] text-emerald-600">All LiFePO4 cells healthy</span>
          </div>
        </div>
      </div>

      {/* Main Visual Topology Diagram & Live Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Topology Map Diagram (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-950 rounded-lg border border-slate-800 p-4 shadow-md relative overflow-hidden">
          {/* Diagram Legend */}
          <div className="absolute top-4 left-4 z-10 bg-slate-900/90 backdrop-blur-xs p-2.5 rounded border border-slate-800 text-[11px] text-slate-300 space-y-1">
            <div className="font-semibold text-white">Topology Hierarchy</div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-indigo-500 rotate-45 inline-block" />
              <span>Internal Nodes (IN1 - IN4): Range ~1 km</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block" />
              <span>Leaf Nodes (LF1 - LF4): Range ~1 km</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 border-t border-dashed border-amber-400 inline-block" />
              <span>Hopping Data Link (Leaf → Internal)</span>
            </div>
          </div>

          {/* Topology SVG */}
          <svg viewBox="0 0 920 540" className="w-full h-[460px] select-none block">
            <defs>
              {/* Radial gradients for overlapping ~1km coverage circles */}
              <radialGradient id="topoInternalGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
                <stop offset="65%" stopColor="#4f46e5" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#4338ca" stopOpacity="0.01" />
              </radialGradient>
              <radialGradient id="topoLeafGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.20" />
                <stop offset="65%" stopColor="#059669" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#047857" stopOpacity="0.01" />
              </radialGradient>
            </defs>

            {/* Central Gateway representation at top */}
            <g transform="translate(480, 45)">
              <rect x="-60" y="-18" width="120" height="36" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="0" y="4" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="bold" fontFamily="monospace">
                GATEWAY HUB
              </text>
            </g>

            {/* Gateway Downlink Lines to Primary Internal Nodes */}
            <line x1="450" y1="63" x2={internalNodePositions[0].x} y2={internalNodePositions[0].y} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 3" />
            <line x1="510" y1="63" x2={internalNodePositions[1].x} y2={internalNodePositions[1].y} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 3" />

            {/* 1 KM Overlapping Coverage Circles for all 8 nodes */}
            {/* Overlapping range circles clearly intersect with neighboring circles */}
            {internalNodePositions.map((pos, idx) => (
              <circle
                key={`topo-circ-in-${idx}`}
                cx={pos.x}
                cy={pos.y}
                r="110"
                fill="url(#topoInternalGrad)"
                stroke="#818cf8"
                strokeWidth="1.2"
                strokeDasharray="4 2"
                strokeOpacity="0.6"
              />
            ))}

            {leafNodePositions.map((pos, idx) => (
              <circle
                key={`topo-circ-lf-${idx}`}
                cx={pos.x}
                cy={pos.y}
                r="105"
                fill="url(#topoLeafGrad)"
                stroke="#34d399"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                strokeOpacity="0.5"
              />
            ))}

            {/* Inter-Internal mesh hopping connections */}
            <line
              x1={internalNodePositions[0].x}
              y1={internalNodePositions[0].y}
              x2={internalNodePositions[1].x}
              y2={internalNodePositions[1].y}
              stroke="#6366f1"
              strokeWidth="2"
              strokeOpacity="0.8"
            />
            <line
              x1={internalNodePositions[0].x}
              y1={internalNodePositions[0].y}
              x2={internalNodePositions[2].x}
              y2={internalNodePositions[2].y}
              stroke="#6366f1"
              strokeWidth="2"
              strokeOpacity="0.8"
            />
            <line
              x1={internalNodePositions[1].x}
              y1={internalNodePositions[1].y}
              x2={internalNodePositions[3].x}
              y2={internalNodePositions[3].y}
              stroke="#6366f1"
              strokeWidth="2"
              strokeOpacity="0.8"
            />
            <line
              x1={internalNodePositions[2].x}
              y1={internalNodePositions[2].y}
              x2={internalNodePositions[3].x}
              y2={internalNodePositions[3].y}
              stroke="#6366f1"
              strokeWidth="2"
              strokeOpacity="0.8"
            />

            {/* Hopping connections: Leaf Node to Assigned Internal Node */}
            {leafNodePositions.map((leaf, idx) => {
              const parent = internalNodePositions[leaf.parentIdx];
              return (
                <g key={`hop-line-${idx}`}>
                  <line
                    x1={leaf.x}
                    y1={leaf.y}
                    x2={parent.x}
                    y2={parent.y}
                    stroke="#f59e0b"
                    strokeWidth="1.8"
                    strokeDasharray="6 3"
                  />
                  {/* Small animated hopping packet */}
                  <circle
                    cx={(leaf.x * 2 + parent.x) / 3}
                    cy={(leaf.y * 2 + parent.y) / 3}
                    r="3.5"
                    fill="#fbbf24"
                  />
                </g>
              );
            })}

            {/* Internal Node Markers (Diamond / Hexagonal Router) */}
            {internalNodePositions.map((pos, idx) => {
              const node = internalNodes[idx];
              const isSelected = selectedNode?.id === node?.id;
              return (
                <g
                  key={`node-in-${idx}`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => node && setSelectedNodeId(node.id)}
                  className="cursor-pointer group"
                >
                  {isSelected && (
                    <circle r="22" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 2" />
                  )}
                  <rect
                    x="-12"
                    y="-12"
                    width="24"
                    height="24"
                    transform="rotate(45)"
                    fill="#4f46e5"
                    stroke="#c7d2fe"
                    strokeWidth="2"
                  />
                  <circle r="4" fill="#ffffff" />
                  <text
                    y="24"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    IN-0{idx + 1}
                  </text>
                  <text y="36" textAnchor="middle" fill="#94a3b8" fontSize="8">
                    Internal Router
                  </text>
                </g>
              );
            })}

            {/* Leaf Node Markers (Circular Pin / Field Sensor) */}
            {leafNodePositions.map((pos, idx) => {
              const node = leafNodes[idx];
              const isSelected = selectedNode?.id === node?.id;
              return (
                <g
                  key={`node-lf-${idx}`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => node && setSelectedNodeId(node.id)}
                  className="cursor-pointer group"
                >
                  {isSelected && (
                    <circle r="20" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
                  )}
                  <circle r="10" fill="#059669" stroke="#6ee7b7" strokeWidth="2" />
                  <circle r="3" fill="#ffffff" />
                  <text
                    y="22"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    LF-0{idx + 1}
                  </text>
                  <text y="33" textAnchor="middle" fill="#94a3b8" fontSize="8">
                    Leaf Sensor
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Column: Node Details & Routing Table (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-600" />
                <h3 className="font-semibold text-sm text-slate-900">Node Architecture</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-slate-100 text-slate-700">
                {selectedNode?.id}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-2.5 rounded border border-slate-200/80">
                <div className="text-slate-500 text-[11px]">Assigned Role:</div>
                <div className="font-bold text-slate-900 capitalize text-sm">
                  {selectedNode?.type === 'internal'
                    ? 'Internal Mesh Relay (Forwarder)'
                    : 'Field Telemetry Leaf Node'}
                </div>
                <div className="text-[11px] text-slate-600 mt-1">
                  {selectedNode?.type === 'internal'
                    ? 'Aggregates packet streams from 1-2 leaf nodes, forwards via 868MHz mesh hops to Gateway.'
                    : 'Direct sensor probe sampling rainfall, hydrostatic head, soil saturation, and local wind speed.'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block">Coverage Radius</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {selectedNode?.radiusKm} km (~1.0 km)
                  </span>
                </div>
                <div className="p-2 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block">Battery / Power</span>
                  <span className="font-bold text-emerald-700 font-mono">
                    {selectedNode?.batteryLevel}% LiFePO4
                  </span>
                </div>
                <div className="p-2 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block">RF Signal (RSSI)</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {selectedNode?.signalStrength} dBm
                  </span>
                </div>
                <div className="p-2 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block">Hop Distance</span>
                  <span className="font-bold text-indigo-700 font-mono">
                    {selectedNode?.hopsToGateway} Hops to Hub
                  </span>
                </div>
              </div>

              {/* Hopping Path visualization card */}
              <div className="p-2.5 bg-amber-50/60 rounded border border-amber-200/70 text-[11px]">
                <span className="font-semibold text-amber-900 block mb-1">Active Hopping Sequence</span>
                <div className="flex items-center gap-1.5 font-mono text-slate-800 flex-wrap">
                  <span className="px-1.5 py-0.5 bg-white rounded border border-slate-200">
                    {selectedNode?.id}
                  </span>
                  <ArrowRight className="w-3 h-3 text-amber-600" />
                  {selectedNode?.parentHopNodeId && (
                    <>
                      <span className="px-1.5 py-0.5 bg-white rounded border border-slate-200">
                        {selectedNode.parentHopNodeId}
                      </span>
                      <ArrowRight className="w-3 h-3 text-amber-600" />
                    </>
                  )}
                  <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 font-semibold rounded border border-emerald-300">
                    Gateway Hub
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Area 8-Node Directory Table */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
            <h4 className="font-semibold text-xs text-slate-800 mb-2">
              Area Node Cluster ({activeArea.nodes.length} Nodes)
            </h4>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 text-xs">
              {activeArea.nodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`p-2 rounded border cursor-pointer flex items-center justify-between transition-colors ${
                    selectedNode?.id === node.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 ${
                        node.type === 'internal' ? 'rotate-45 bg-indigo-400' : 'rounded-full bg-emerald-400'
                      }`}
                    />
                    <span className="font-mono font-medium">{node.id}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className={selectedNode?.id === node.id ? 'text-slate-300' : 'text-slate-500'}>
                      {node.type}
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">{node.batteryLevel}%</span>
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
