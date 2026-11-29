import React, { useState } from 'react';
import { LocationConfig, EnvironmentalAlert } from '../types/environmental';
import { 
  Bell, 
  AlertTriangle, 
  CheckCircle2, 
  Filter, 
  MapPin, 
  Clock, 
  Send, 
  PhoneCall, 
  ShieldCheck, 
  Share2 
} from 'lucide-react';

interface AlertsViewProps {
  currentLocation: LocationConfig;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  currentLocation,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | 'Critical' | 'Warning' | 'Advisory'>('all');
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());
  const [dispatchedMessage, setDispatchedMessage] = useState<string | null>(null);

  const toggleAcknowledge = (id: string) => {
    setAcknowledgedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredAlerts = currentLocation.alerts.filter((alert) => {
    if (severityFilter !== 'all' && alert.severity !== severityFilter) {
      return false;
    }
    return true;
  });

  const handleSimulateDispatch = (alert: EnvironmentalAlert) => {
    setDispatchedMessage(`Dispatched automated emergency SMS & broadcast siren to ${alert.locationArea} emergency command center.`);
    setTimeout(() => setDispatchedMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Alert Center Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                DISASTER WARNING DISPATCH
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Regional Warning Desk: {currentLocation.name}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Active Environmental Incident Alerts
            </h2>
            <p className="text-xs text-slate-500">
              Operational early-warning notifications triggered automatically when acoustic water gauges, rain gauges, or soil moisture sensors exceed threshold crests.
            </p>
          </div>

          {/* Severity Filter Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-md text-xs">
            <button
              onClick={() => setSeverityFilter('all')}
              className={`px-3 py-1.5 rounded font-medium transition-colors ${
                severityFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({currentLocation.alerts.length})
            </button>
            <button
              onClick={() => setSeverityFilter('Critical')}
              className={`px-3 py-1.5 rounded font-medium transition-colors ${
                severityFilter === 'Critical'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-rose-700 hover:text-rose-900'
              }`}
            >
              Critical ({currentLocation.alerts.filter((a) => a.severity === 'Critical').length})
            </button>
            <button
              onClick={() => setSeverityFilter('Warning')}
              className={`px-3 py-1.5 rounded font-medium transition-colors ${
                severityFilter === 'Warning'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-amber-700 hover:text-amber-900'
              }`}
            >
              Warning ({currentLocation.alerts.filter((a) => a.severity === 'Warning').length})
            </button>
            <button
              onClick={() => setSeverityFilter('Advisory')}
              className={`px-3 py-1.5 rounded font-medium transition-colors ${
                severityFilter === 'Advisory'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-blue-700 hover:text-blue-900'
              }`}
            >
              Advisory ({currentLocation.alerts.filter((a) => a.severity === 'Advisory').length})
            </button>
          </div>
        </div>

        {/* Temporary Dispatch Status Toast */}
        {dispatchedMessage && (
          <div className="mt-3 p-3 bg-emerald-50 border border-emerald-300 rounded-md text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dispatchedMessage}</span>
          </div>
        )}
      </div>

      {/* Alert Cards List */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const isAcked = acknowledgedIds.has(alert.id);
          const isCrit = alert.severity === 'Critical';
          const isWarn = alert.severity === 'Warning';

          return (
            <div
              key={alert.id}
              className={`p-5 rounded-lg border transition-all bg-white ${
                isAcked
                  ? 'opacity-70 border-slate-200 bg-slate-50/50'
                  : isCrit
                  ? 'border-rose-300 ring-1 ring-rose-200'
                  : isWarn
                  ? 'border-amber-300'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 p-1.5 rounded-full shrink-0 ${
                      isCrit
                        ? 'bg-rose-100 text-rose-700'
                        : isWarn
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </span>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          isCrit
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : isWarn
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="font-mono text-xs text-slate-500">{alert.code}</span>
                      <span className="text-slate-400 text-xs">•</span>
                      <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {alert.timestamp}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base mt-1">
                      {alert.headline}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start">
                  <button
                    onClick={() => toggleAcknowledge(alert.id)}
                    className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      isAcked
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isAcked ? 'Acknowledged' : 'Acknowledge'}</span>
                  </button>

                  <button
                    onClick={() => handleSimulateDispatch(alert)}
                    className="px-3 py-1.5 rounded text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Warning</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed my-3 bg-slate-50 p-3 rounded border border-slate-100">
                {alert.detail}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span><strong>Monitored Zone:</strong> {alert.locationArea}</span>
                </div>
                <div className="text-slate-700">
                  <strong>Recommended Operational Action:</strong> {alert.suggestedAction}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Emergency Contacts Directory */}
      <div className="bg-slate-900 text-slate-100 rounded-lg p-5 border border-slate-800 shadow-sm">
        <h4 className="font-bold text-sm text-white mb-2 flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-emerald-400" />
          Disaster Management Authority Hotlines: {currentLocation.name}, {currentLocation.state}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300 mt-3 font-mono">
          <div className="p-2.5 bg-slate-800/80 rounded border border-slate-700">
            <span className="text-slate-400 text-[10px] block">Emergency Control Room</span>
            <span className="font-bold text-white text-sm">1077 (Toll-Free)</span>
          </div>
          <div className="p-2.5 bg-slate-800/80 rounded border border-slate-700">
            <span className="text-slate-400 text-[10px] block">State Disaster Management Desk</span>
            <span className="font-bold text-white text-sm">112 / 1070</span>
          </div>
          <div className="p-2.5 bg-slate-800/80 rounded border border-slate-700">
            <span className="text-slate-400 text-[10px] block">Flood & Coastal Rescue Bureau</span>
            <span className="font-bold text-white text-sm">022-22694725 / 044-25619206</span>
          </div>
        </div>
      </div>
    </div>
  );
};
