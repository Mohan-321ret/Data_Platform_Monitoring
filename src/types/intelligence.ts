import type { StatusVariant } from './common';

export type MLModelStatus = 'Nominal' | 'Drift Warning' | 'Retraining';

export type PredictionCategory =
  | 'Pipeline Failure Prediction'
  | 'Resource Consumption Forecast'
  | 'Data Volume Forecast'
  | 'Schema Risk Forecast'
  | 'Anomaly Detection';

export type PredictionStatus = 'Active' | 'Acknowledged' | 'Mitigated';

export interface ModelFeatureWeight {
  feature: string;
  weightPct: number;
  direction: 'increases_risk' | 'stabilizes';
  currentValue: string;
}

export interface AdaptiveMLModel {
  id: string;
  name: string;
  family: string;
  targetDomain: string;
  precisionPct: number;
  recallPct: number;
  f1Score: number;
  driftPsi: number;
  status: MLModelStatus;
  lastRetrained: string;
  trainingWindow: string;
  predictionsServed24h: number;
  featureWeights: ModelFeatureWeight[];
}

export interface PredictiveForecastRecord {
  id: string;
  category: PredictionCategory;
  headline: string;
  affectedAsset: string;
  summary: string;
  confidencePct: number;
  riskVariant: StatusVariant;
  horizonWindow: string;
  predictedAt: string;
  modelName: string;
  status: PredictionStatus;
  correlatedIncidentId?: string;
  contributingFactors: string[];
  featureAttributions: ModelFeatureWeight[];
  recommendedAction: string;
  targetRoute: string;
}

export type MLAnomalyStatus = 'Open' | 'Confirmed' | 'False Positive' | 'Mitigated';

export interface MLDetectedAnomaly {
  id: string;
  title: string;
  assetName: string;
  domain: 'Pipeline' | 'Data Quality' | 'Infrastructure' | 'Schema';
  modelName: string;
  anomalyScore: number;
  baselineExpected: string;
  observedValue: string;
  severity: 'Critical' | 'High' | 'Medium';
  detectedAt: string;
  status: MLAnomalyStatus;
  correlatedIncidentId?: string;
}

export interface AIIntelligenceKPIs {
  activeModels: number;
  predictionPrecisionPct: number;
  predictedFailures24h: number;
  detectedAnomaliesToday: number;
  avgLeadTimeMinutes: number;
  driftWatchlistCount: number;
}

export interface ModelPerformancePoint {
  day: string;
  precisionPct: number;
  recallPct: number;
  falsePositiveRatePct: number;
}

export interface RiskHorizonPoint {
  window: string;
  failureRiskScore: number;
  resourcePressureScore: number;
  predictedIncidents: number;
}

export interface AnomalyScoreSeriesPoint {
  timestamp: string;
  observedScore: number;
  baselineScore: number;
}

export type CausalCategory =
  | 'Resource Contention'
  | 'Upstream Schema Mutation'
  | 'Data Skew'
  | 'Code Deployment'
  | 'Dependency Timeout';

export type SignalLayer = 'Schema' | 'Pipeline' | 'Infrastructure' | 'Deployment';

export type HypothesisStatus = 'Candidate' | 'Confirmed' | 'Dismissed';

export interface CausalHypothesis {
  id: string;
  rank: number;
  title: string;
  category: CausalCategory;
  confidencePct: number;
  summary: string;
  status: HypothesisStatus;
  evidence: string[];
  affectedLayer: string;
}

export interface CausalTimelineEvent {
  id: string;
  relativeOffset: string;
  timestamp: string;
  layer: SignalLayer;
  sourceSystem: string;
  eventTitle: string;
  detail: string;
  severity: 'Critical' | 'Warning' | 'Info';
}

export interface RCAInvestigation {
  id: string;
  incidentId: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium';
  status: 'Analyzing' | 'Root Cause Identified' | 'Resolved';
  affectedComponent: string;
  domain: string;
  startedAt: string;
  mttdMinutes: number;
  autoCorrelationPct: number;
  primaryCategory: CausalCategory;
  upstreamTrigger: string;
  downstreamImpact: string[];
  hypotheses: CausalHypothesis[];
  timeline: CausalTimelineEvent[];
  remediationSteps: string[];
  relatedRoutes: Array<{ label: string; path: string }>;
}

export interface RCAOverviewKPIs {
  openInvestigations: number;
  avgMttdMinutes: number;
  autoCorrelatedRatePct: number;
  topCategoryLabel: string;
  verifiedCausesCount: number;
  totalAnalyzedCount: number;
}

export interface RCACategoryMetric {
  category: CausalCategory;
  count: number;
  sharePct: number;
}

export interface RCAMttdPoint {
  week: string;
  mttdMinutes: number;
  manualBaselineMinutes: number;
}
