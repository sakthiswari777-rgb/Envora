import React, { useState } from 'react';
import { LocationConfig } from '../types/environmental';
import { 
  History, 
  Download, 
  Calendar, 
  CheckCircle2, 
  CloudRain, 
  Waves, 
  AlertTriangle, 
  FileSpreadsheet 
} from 'lucide-react';

interface HistoricalDataViewProps {
  currentLocation: LocationConfig;
}

export const HistoricalDataView: React.FC<HistoricalDataViewProps> = ({
  currentLocation,
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleExportCSV = () => {
    // Generate simple CSV content for download
    const headers = ['Year_Event', 'Peak_Rainfall_mm', 'Inundation_Depth_m', 'Affected_Wards', 'Operational_Notes'];
    const rows = currentLocation.historicalEvents.map((ev) => [
      `"${ev.year} - ${ev.event}"`,
      ev.peakRainfallMm,
      ev.inundationDepthM,
      `"${ev.affectedWards}"`,
      `"${ev.notes.replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TerraWatch_${currentLocation.id}_historical_records.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Historical Data Header */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                DISASTER RETROSPECTIVE ARCHIVE
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Benchmark Deluges & Cyclonic Events: {currentLocation.name}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Historical Environmental Events & Inundation Benchmarks
            </h2>
            <p className="text-xs text-slate-500">
              Long-term precipitation records and water crest benchmarks used to calibrate TerraWatch's localized alert thresholds.
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Historical Dataset (CSV)</span>
          </button>
        </div>

        {downloadSuccess && (
          <div className="mt-3 p-3 bg-emerald-50 border border-emerald-300 rounded-md text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>CSV dataset successfully generated and downloaded for {currentLocation.name}.</span>
          </div>
        )}
      </div>

      {/* Historical Deluge Records Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900 text-sm">
            Major Historical Weather Extremes ({currentLocation.name})
          </h3>
          <span className="text-xs text-slate-500">
            Certified meteorological records from Regional Meteorological Centre & Disaster Management Cells.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Period / Episode</th>
                <th className="py-3 px-3">Event Classification</th>
                <th className="py-3 px-3">Peak 24h Rainfall</th>
                <th className="py-3 px-3">Inundation Depth</th>
                <th className="py-3 px-3">Severely Impacted Zones</th>
                <th className="py-3 px-4">Hydrological Impact & Lessons Learned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {currentLocation.historicalEvents.map((ev, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                    {ev.year}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-800">
                    {ev.event}
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                    {ev.peakRainfallMm} mm
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-teal-800 whitespace-nowrap">
                    {ev.inundationDepthM} m
                  </td>
                  <td className="py-3.5 px-3 text-slate-600">
                    {ev.affectedWards}
                  </td>
                  <td className="py-3.5 px-4 text-slate-650 leading-relaxed max-w-md">
                    {ev.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comparison Insights Card */}
      <div className="bg-slate-50 rounded-lg border border-slate-200 p-5">
        <h4 className="font-semibold text-sm text-slate-900 mb-2">
          Threshold Calibration Insights for {currentLocation.name}
        </h4>
        <p className="text-xs text-slate-650 leading-relaxed">
          The alert thresholds configured in TerraWatch for {currentLocation.name} are derived by analyzing these extreme events.
          Whenever a sub-catchment logs rainfall rates exceeding 25 mm/hr or water gauge rise rates exceeding 0.3 m/hr, automated mesh notifications escalate through Phase 1 to Phase 2 to prevent rapid inundation of critical transportation and residential arteries.
        </p>
      </div>
    </div>
  );
};
