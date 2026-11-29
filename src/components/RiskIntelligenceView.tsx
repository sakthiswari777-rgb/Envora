import React from 'react';
import { LocationConfig, LocationRiskProfile } from '../types/environmental';
import { 
  ShieldAlert, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Layers, 
  CheckCircle2, 
  MapPin, 
  ShieldCheck, 
  FileText 
} from 'lucide-react';

interface RiskIntelligenceViewProps {
  currentLocation: LocationConfig;
}

export const RiskIntelligenceView: React.FC<RiskIntelligenceViewProps> = ({
  currentLocation,
}) => {
  return (
    <div className="space-y-6">
      {/* Header Profile */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                DISASTER RISK MODELING
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Vulnerability Assessment Matrix: {currentLocation.name}, {currentLocation.state}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Risk Intelligence & Threat Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Evaluated against real-time catchment precipitation, hydraulic water levels, soil moisture saturation, and coastal hydrodynamics.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Composite Risk Index:</span>
            <span className="px-3 py-1 rounded bg-amber-50 border border-amber-300 font-bold font-mono text-amber-800 text-sm">
              {Math.round(
                currentLocation.riskProfiles.reduce((acc, r) => acc + r.score, 0) /
                  currentLocation.riskProfiles.length
              )} / 100 (HIGH ELEVATION)
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-600">
          <span className="font-medium text-slate-700">Classification Scale:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Low (0 - 39)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
            <span>Moderate (40 - 64)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>High (65 - 84)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>Critical (85 - 100)</span>
          </div>
        </div>
      </div>

      {/* Location-Specific Risk Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentLocation.riskProfiles.map((risk) => {
          const isCritical = risk.level === 'Critical';
          const isHigh = risk.level === 'High';
          const isModerate = risk.level === 'Moderate';

          return (
            <div
              key={risk.id}
              className={`rounded-lg border p-5 shadow-xs transition-all bg-white ${
                isCritical
                  ? 'border-rose-300 ring-1 ring-rose-200'
                  : isHigh
                  ? 'border-amber-300'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    {risk.category}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mt-0.5">{risk.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                      isCritical
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : isHigh
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {risk.level}
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {risk.score}/100
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-650 leading-relaxed mb-3">
                {risk.description}
              </p>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full rounded-full transition-all ${
                    isCritical
                      ? 'bg-rose-500'
                      : isHigh
                      ? 'bg-amber-500'
                      : isModerate
                      ? 'bg-teal-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${risk.score}%` }}
                />
              </div>

              {/* Key Indicators & Trend */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Key Sensor Factor:</span>
                  <span className="font-medium text-slate-800 text-right">{risk.keyIndicator}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Trend Analysis:</span>
                  <span className="flex items-center gap-1 font-medium capitalize">
                    {risk.trend === 'rising' ? (
                      <>
                        <TrendingUp className="w-3.5 h-3.5 text-rose-600" />
                        <span className="text-rose-700">Rapidly Escalating</span>
                      </>
                    ) : risk.trend === 'stable' ? (
                      <>
                        <Minus className="w-3.5 h-3.5 text-amber-600" />
                        <span className="text-amber-700">Steady State Elevated</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">De-escalating</span>
                      </>
                    )}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 block mb-1">Vulnerable Localities:</span>
                  <div className="flex flex-wrap gap-1">
                    {risk.affectedZones.map((zone, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200"
                      >
                        {zone}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contingency Protocols & Operational SOP Box */}
      <div className="bg-slate-900 text-slate-100 rounded-lg p-5 border border-slate-800 shadow-sm">
        <h3 className="font-bold text-sm text-white mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-400" />
          Standard Operating Protocol (SOP) for {currentLocation.name}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 mt-3">
          <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
            <span className="font-bold text-amber-400 block mb-1">Phase 1: Hydrological Warning</span>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Deploy mobile dewatering pumps at low-lying subway crossings and activate storm flap gate monitoring teams along tidal outfalls.
            </p>
          </div>
          <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
            <span className="font-bold text-rose-400 block mb-1">Phase 2: Red Inundation Alarm</span>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Issue localized SMS warnings, redirect low-lying suburban rail/road corridors, and initiate emergency catchment sluice release protocols.
            </p>
          </div>
          <div className="p-3 bg-slate-800/80 rounded border border-slate-700">
            <span className="font-bold text-emerald-400 block mb-1">Phase 3: Post-Crest Recovery</span>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Inspect macro-drain trash-racks, conduct culvert silt soundings, and recalibrate hydrostatic gauge datums post-event.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
