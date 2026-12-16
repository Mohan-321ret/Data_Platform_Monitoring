export type AIRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type MLModelStatus =
  | 'Active'
  | 'Monitoring'
  | 'Retraining Required'
  | 'Inactive';

export type AIAnomalyCategory = 'Infrastructure' | 'Pipeline' | 'Data';
export type AIAnomalyStatus =
  | 'New'
  | 'Acknowledged'
  | 'Investigating'
  | 'Incident Created'
  | 'Resolved';

export type AIRecommendationStatus =
  | 'New'
  | 'Reviewed'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export type AITimelineCategory =
  | 'Pipeline Prediction'
  | 'Resource Forecast'
  | 'Data Quality Risk'
  | 'Anomaly Detection'
  | 'Model Monitoring'
  | 'Preventive Recommendation';

export interface AIOverviewKPIs {
  activeModels: number;
  predictionsToday: number;
  highRiskPredictions: number;
  anomaliesDetected: number;
  avgConfidencePct: number;
  preventiveRecommendations: number;
  modelsRequiringAttention: number;
}

export interface AIPredictionActivityPoint {
  day: string;
  predictions: number;
  highRisk: number;
  anomalies: number;
}

export interface AIIntelligenceSummaryItem {
  id: string;
  title: string;
  statusLabel: string;
  riskLevel: AIRiskLevel;
  summary: string;
  targetTab: string;
}

export interface AICapabilitySummary {
  id: string;
  title: string;
  status: string;
  latestPrediction: string;
  confidencePct: number;
  horizon: string;
  riskLevel: AIRiskLevel;
  targetTab: string;
  trend: Array<{ label: string; value: number }>;
}

export interface XAIContributionFactor {
  factor: string;
  contributionPct: number;
  direction: 'increases_risk' | 'reduces_risk';
  observedSignal: string;
  baselineSignal: string;
  category: 'Primary' | 'Secondary' | 'Protective';
}

export interface PipelinePredictionRecord {
  id: string;
  pipelineName: string;
  layer: 'Bronze' | 'Silver' | 'Gold';
  failureProbabilityPct: number;
  confidencePct: number;
  riskLevel: AIRiskLevel;
  predictedDurationMin: number;
  historicalAvgDurationMin: number;
  mainRiskSignal: string;
  predictedAt: string;
  horizon: string;
  owner: string;
  recentFailureRatePct: number;
  historicalExecutionTrend: Array<{ run: string; durationMin: number; predictedMin?: number }>;
  resourceUsageTrend: Array<{ window: string; cpuPct: number; memoryPct: number }>;
  recentFailures: Array<{ runId: string; timestamp: string; reason: string }>;
  contributingFactors: XAIContributionFactor[];
  investigationSteps: string[];
  preventiveActions: string[];
}

export type ResourceForecastType = 'CPU' | 'Memory' | 'Disk' | 'Network';
export type ForecastHorizonOption = '1h' | '6h' | '24h' | '7d' | '30d';
export type ForecastTimeRangeOption = '6h' | '24h' | '7d';

export interface ResourceForecastPoint {
  timestamp: string;
  historical?: number;
  predicted?: number;
  rangeLow?: number;
  rangeHigh?: number;
}

export interface ResourceForecastProfile {
  resourceType: ResourceForecastType;
  unit: '%' | 'Mbps';
  currentUtilization: number;
  predictedPeak: number;
  forecastConfidencePct: number;
  riskLevel: AIRiskLevel;
  warningThreshold: number;
  criticalThreshold: number;
  expectedThresholdBreach: string;
  suggestedAction: string;
  horizonSnapshots: Array<{
    horizon: ForecastHorizonOption;
    label: string;
    value: number;
    risk: AIRiskLevel;
  }>;
  seriesByRange: Record<ForecastTimeRangeOption, ResourceForecastPoint[]>;
}

export interface DataVolumeForecastRecord {
  id: string;
  datasetName: string;
  layer: 'Bronze' | 'Silver' | 'Gold';
  currentRecordsM: number;
  dailyGrowthPct: number;
  forecast7dRecordsM: number;
  expectedStorageGrowthPct: number;
  currentStorageGb: number;
  forecastedStorageGb: number;
  riskLevel: AIRiskLevel;
  confidencePct: number;
  trend: Array<{ day: string; historicalM?: number; predictedM?: number }>;
}

export interface LayerVolumeComparison {
  layer: 'Bronze' | 'Silver' | 'Gold';
  currentTb: number;
  forecast30dTb: number;
  growthPct: number;
}

export interface DataQualityPredictionRecord {
  id: string;
  datasetName: string;
  layer: 'Bronze' | 'Silver' | 'Gold';
  currentScorePct: number;
  predictedScorePct: number;
  riskLevel: AIRiskLevel;
  mainSignal: string;
  confidencePct: number;
  horizon: string;
  dimensionForecasts: {
    completenessPct: number;
    uniquenessPct: number;
    validityPct: number;
    freshnessPct: number;
  };
  contributingSignals: string[];
  preventiveActions: string[];
  trend: Array<{ day: string; historicalScore?: number; predictedScore?: number }>;
}

export interface AIAnomalyRecord {
  id: string;
  category: AIAnomalyCategory;
  affectedTarget: string;
  metricName: string;
  expectedValue: string;
  observedValue: string;
  deviationLabel: string;
  severity: AIRiskLevel;
  confidencePct: number;
  detectedAt: string;
  status: AIAnomalyStatus;
  description: string;
  linkedIncidentId?: string;
}

export interface AIAnomalyTrendPoint {
  time: string;
  baseline: number;
  observed: number;
  isAnomaly: boolean;
  anomalyId?: string;
}

export interface MLModelRegistryItem {
  id: string;
  name: string;
  modelType: string;
  version: string;
  previousVersion: string;
  status: MLModelStatus;
  lastUpdated: string;
  predictionCount: number;
  accuracyMetricLabel: string;
  accuracyValuePct: number;
  previousAccuracyPct: number;
  healthLabel: 'Healthy' | 'Watch' | 'Degraded' | 'Paused';
  frameworkTarget: string;
  featuresUsed: string[];
  recentPredictions: Array<{ timestamp: string; target: string; output: string; confidencePct: number }>;
}

export interface ModelPerformanceRecord {
  modelId: string;
  modelName: string;
  accuracyPct: number;
  previousAccuracyPct: number;
  precisionPct: number;
  recallPct: number;
  f1ScorePct: number;
  latencyMs: number;
  predictionVolume7d: number;
  driftStatus: 'Stable' | 'Drift Detected' | 'Confidence Drop' | 'Degraded';
  driftNote: string;
  lastEvaluation: string;
  recommendedAction: string;
}

export interface ModelPerformanceTrendPoint {
  day: string;
  accuracyPct: number;
  confidencePct: number;
  driftIndex: number;
}

export interface PredictionFeedbackEntry {
  id: string;
  predictionRef: string;
  modelId: string;
  modelName: string;
  pipelineName: string;
  predictedRisk: string;
  predictedAt: string;
  actualOutcome: 'Pending' | 'Succeeded' | 'Failed' | 'Degraded';
  verdict: 'Pending' | 'Correct' | 'Incorrect';
  comments: string;
  reviewedBy?: string;
  reviewedAt?: string;
  markedForRetraining: boolean;
}

export interface PreventiveRecommendationRecord {
  id: string;
  title: string;
  category: 'Pipeline Performance' | 'Data Quality' | 'Resource Capacity' | 'Model Governance';
  relatedSource: string;
  severity: AIRiskLevel;
  explanation: string;
  suggestedActions: string[];
  potentialBenefit: string;
  status: AIRecommendationStatus;
  linkedIncidentId?: string;
}

export interface IntelligenceTimelineEvent {
  id: string;
  category: AITimelineCategory;
  target: string;
  severity: AIRiskLevel;
  timestamp: string;
  description: string;
  status: string;
}
