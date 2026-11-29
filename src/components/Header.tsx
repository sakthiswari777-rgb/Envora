import React, { useState, useEffect } from 'react';
import { LocationId, LocationConfig } from '../types/environmental';
import { 
  ShieldCheck, 
  AlertTriangle, 
  MapPin, 
  Clock, 
  RefreshCw, 
  Radio, 
  Layers,
  ChevronDown
} from 'lucide-react';

interface HeaderProps {
  currentLocation: LocationConfig;
  onSelectLocation: (locId: LocationId) => void;
  onRefreshData: () => void;
  lastUpdated: Date;
  isAutoRefresh: boolean;
  onToggleAutoRefresh: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onSelectLocation,
  onRefreshData,
  lastUpdated,
  isAutoRefresh,
  onToggleAutoRefresh,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: 'Asia/Kolkata',
        }) + ' IST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const locations: { id: LocationId; label: string; state: string }[] = [
    { id: 'mumbai', label: 'Mumbai', state: 'Maharashtra' },
    { id: 'kerala', label: 'Kerala', state: 'Statewide' },
    { id: 'chennai', label: 'Chennai', state: 'Tamil Nadu' },
  ];

  const criticalCount = currentLocation.alerts.filter((a) => a.severity === 'Critical').length;

  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-emerald-600 flex items-center justify-center shadow-inner border border-emerald-500/40">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-lg text-white">TERRAWATCH</span>
                <span className="text-xs px-2 py-0.5 rounded font-mono bg-slate-800 text-emerald-400 border border-slate-700">
                  LIVE GRID
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Environmental & Disaster Risk Intelligence Platform
              </p>
            </div>
          </div>

          {/* Location Selector (Core requirement: Mumbai, Kerala, Chennai) */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-750 border border-slate-700 text-sm font-medium text-slate-100 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500"
                aria-label="Select Monitored Region"
              >
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-white">{currentLocation.name}</span>
                <span className="text-slate-400 text-xs hidden md:inline">({currentLocation.state})</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-850 rounded-md shadow-xl border border-slate-700 py-1 z-50">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-750">
                    Switch Environmental Region
                  </div>
                  {locations.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => {
                        onSelectLocation(loc.id);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between transition-colors ${
                        currentLocation.id === loc.id
                          ? 'bg-emerald-950/50 text-emerald-300 font-semibold border-l-2 border-emerald-500'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 opacity-70" />
                        <span>{loc.label}</span>
                      </div>
                      <span className="text-xs text-slate-400">{loc.state}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick System Status & Critical Warning Pill */}
            <div className="hidden lg:flex items-center gap-2">
              {criticalCount > 0 ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span>{criticalCount} Critical Alerts</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Grid Stable</span>
                </div>
              )}

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700/80 text-slate-300 text-xs font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{currentTime || '15:44 IST'}</span>
              </div>
            </div>

            {/* Refresh & Live Feed Controls */}
            <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
              <button
                onClick={onRefreshData}
                title="Refresh Live Sensor Telemetry"
                className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                aria-label="Refresh Data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={onToggleAutoRefresh}
                title={isAutoRefresh ? 'Auto-sync is ON (every 10s)' : 'Auto-sync is PAUSED'}
                className={`text-[11px] px-2 py-1 rounded font-mono border transition-colors hidden sm:block ${
                  isAutoRefresh
                    ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/70'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {isAutoRefresh ? 'AUTO-SYNC' : 'PAUSED'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
