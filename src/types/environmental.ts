export type LocationId = 'mumbai' | 'kerala' | 'chennai';

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export type NodeType = 'internal' | 'leaf';

export interface SensorNode {
  id: string;
  name: string;
  type: NodeType;
  areaId: string;
  areaName: string;
  lat: number;
  lng: number;
  // Node offset in km or relative coordinates for realistic visualization
  radiusKm: number; // ~1.0 km coverage
  batteryLevel: number; // percentage
  signalStrength: number; // dBm or percentage
  status: 'online' | 'degraded' | 'offline';
  hopsToGateway: number;
  parentHopNodeId?: string; // which internal node this leaf or internal hops to
  lastPingSecsAgo: number;
  telemetry: {
    rainfallMmPerHour: number;
    waterLevelMeters: number;
    waterThresholdMeters: number;
    temperatureC: number;
    humidityPct: number;
    soilMoisturePct?: number; // prominent for Kerala & floodplains
    windSpeedKmh: number;
    drainDischargeCusecs?: number; // for urban drainage
  };
}

export interface MonitoredArea {
  id: string;
  name: string;
  subRegion: string;
  category: 'urban_basin' | 'coastal' | 'river_catchment' | 'hill_slope' | 'drainage_corridor';
  centerLat: number;
  centerLng: number;
  overallRisk: RiskLevel;
  riskScore: number; // 0 - 100
  summary: string;
  primaryThreat: string;
  currentWaterLevelM: number;
  dangerWaterLevelM: number;
  rainfall24hMm: number;
  nodes: SensorNode[]; // 4 internal + 4 leaf nodes = 8 nodes
}

export interface LocationRiskProfile {
  id: string;
  category: string;
  title: string;
  description: string;
  level: RiskLevel;
  score: number; // 0 - 100
  trend: 'rising' | 'stable' | 'decreasing';
  keyIndicator: string;
  affectedZones: string[];
}

export interface EnvironmentalAlert {
  id: string;
  code: string;
  timestamp: string;
  severity: 'Critical' | 'Warning' | 'Advisory';
  headline: string;
  detail: string;
  locationArea: string;
  suggestedAction: string;
  acknowledged?: boolean;
}

export interface LocationConfig {
  id: LocationId;
  name: string;
  state: string;
  tagline: string;
  shortDescription: string;
  centerCoordinates: { lat: number; lng: number };
  zoomLevel: number;
  monitoredAreas: MonitoredArea[];
  riskProfiles: LocationRiskProfile[];
  alerts: EnvironmentalAlert[];
  metricsSummary: {
    avgRainfall24hMm: number;
    maxWaterLevelRiseM: number;
    activeSensors: number;
    totalSensors: number;
    activePumpingStations?: number;
    criticalAreasCount: number;
    monsoonStatus: string;
    soilMoistureAvg?: number;
    tideStatus?: string;
  };
  analyticsData: {
    timestamps: string[];
    rainfallSeries: number[];
    waterLevelSeries: number[];
    riskIndexSeries: number[];
    alertDistribution: { name: string; count: number }[];
  };
  historicalEvents: {
    year: string;
    event: string;
    peakRainfallMm: number;
    inundationDepthM: number;
    affectedWards: string;
    notes: string;
  }[];
}
