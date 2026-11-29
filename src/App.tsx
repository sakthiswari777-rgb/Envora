import React, { useState, useEffect } from 'react';
import { LocationId } from './types/environmental';
import { LOCATIONS_DATA } from './data/locationsData';
import { Header } from './components/Header';
import { Navigation, NavTabId } from './components/Navigation';
import { OverviewView } from './components/OverviewView';
import { LiveMonitoringView } from './components/LiveMonitoringView';
import { RiskIntelligenceView } from './components/RiskIntelligenceView';
import { GeospatialMapView } from './components/GeospatialMapView';
import { NetworkTopologyView } from './components/NetworkTopologyView';
import { AlertsView } from './components/AlertsView';
import { AnalyticsView } from './components/AnalyticsView';
import { HistoricalDataView } from './components/HistoricalDataView';

export default function App() {
  const [selectedLocationId, setSelectedLocationId] = useState<LocationId>('mumbai');
  const [activeTab, setActiveTab] = useState<NavTabId>('overview');
  const [selectedAreaId, setSelectedAreaId] = useState<string | undefined>(undefined);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isAutoRefresh, setIsAutoRefresh] = useState<boolean>(true);
  const [telemetryTick, setTelemetryTick] = useState<number>(0);

  // Get current location data
  const currentLocation = LOCATIONS_DATA[selectedLocationId];

  // Refresh trigger (e.g. simulate sensor jitter/pings)
  const handleRefreshData = () => {
    setLastUpdated(new Date());
    setTelemetryTick((t) => t + 1);
  };

  // Auto-refresh interval (every 12 seconds)
  useEffect(() => {
    if (!isAutoRefresh) return;
    const timer = setInterval(() => {
      handleRefreshData();
    }, 12000);
    return () => clearInterval(timer);
  }, [isAutoRefresh]);

  // When switching location, reset selected area
  const handleSelectLocation = (locId: LocationId) => {
    setSelectedLocationId(locId);
    setSelectedAreaId(undefined);
  };

  // Navigating to map with specific area selected
  const handleSelectAreaForMap = (areaId: string) => {
    setSelectedAreaId(areaId);
    setActiveTab('geospatial-maps');
  };

  const alertCount = currentLocation.alerts.length;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Header with Location Switcher & Clock */}
      <Header
        currentLocation={currentLocation}
        onSelectLocation={handleSelectLocation}
        onRefreshData={handleRefreshData}
        lastUpdated={lastUpdated}
        isAutoRefresh={isAutoRefresh}
        onToggleAutoRefresh={() => setIsAutoRefresh(!isAutoRefresh)}
      />

      {/* 8-Tab Navigation Bar */}
      <Navigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        alertCount={alertCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <OverviewView
            currentLocation={currentLocation}
            onNavigateTab={setActiveTab}
            onSelectAreaForMap={handleSelectAreaForMap}
          />
        )}

        {activeTab === 'live-monitoring' && (
          <LiveMonitoringView
            currentLocation={currentLocation}
            onRefreshData={handleRefreshData}
          />
        )}

        {activeTab === 'risk-intelligence' && (
          <RiskIntelligenceView currentLocation={currentLocation} />
        )}

        {activeTab === 'geospatial-maps' && (
          <GeospatialMapView
            currentLocation={currentLocation}
            selectedAreaId={selectedAreaId}
            onSelectArea={(areaId) => setSelectedAreaId(areaId)}
          />
        )}

        {activeTab === 'network-topology' && (
          <NetworkTopologyView
            currentLocation={currentLocation}
            selectedAreaId={selectedAreaId}
            onSelectArea={(areaId) => setSelectedAreaId(areaId)}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView currentLocation={currentLocation} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView currentLocation={currentLocation} />
        )}

        {activeTab === 'historical-data' && (
          <HistoricalDataView currentLocation={currentLocation} />
        )}
      </main>

      {/* Professional Control-Room Footer (No Chatbot, clean metadata) */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-200">TerraWatch Platform</span>
            <span>•</span>
            <span>Environmental Disaster Risk Intelligence Grid</span>
            <span>•</span>
            <span className="text-emerald-400 font-mono">Mesh Protocol v2.4</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400 text-[11px]">
            <span>Active Catchment: {currentLocation.name} ({currentLocation.state})</span>
            <span>•</span>
            <span>Datum: WGS84</span>
            <span>•</span>
            <span>Municipal & Disaster Response Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
