import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';
import {
  AI_INTELLIGENCE_KPIS,
  ANOMALY_SCORE_SERIES,
  INITIAL_ML_ANOMALIES,
  INITIAL_ML_MODELS,
  INITIAL_PREDICTIONS,
  MODEL_PERFORMANCE_14D,
  RISK_HORIZON_24H,
} from '@/src/mock-data/intelligence';
import type {
  AdaptiveMLModel,
  AIIntelligenceKPIs,
  AnomalyScoreSeriesPoint,
  MLAnomalyStatus,
  MLDetectedAnomaly,
  ModelPerformancePoint,
  PredictionStatus,
  PredictiveForecastRecord,
  RiskHorizonPoint,
} from '@/src/types';

export interface AIIntelligenceSnapshot {
  kpis: AIIntelligenceKPIs;
  performance14d: ModelPerformancePoint[];
  riskHorizon24h: RiskHorizonPoint[];
  anomalySeries: AnomalyScoreSeriesPoint[];
  models: AdaptiveMLModel[];
  predictions: PredictiveForecastRecord[];
  anomalies: MLDetectedAnomaly[];
}

/**
 * Simulated adaptive ML telemetry service prepared for future MLflow / SageMaker / Prometheus inference endpoints.
 */
class AIIntelligenceService {
  private models: AdaptiveMLModel[] = INITIAL_ML_MODELS.map((m) => ({
    ...m,
    featureWeights: [...m.featureWeights],
  }));
  private predictions: PredictiveForecastRecord[] = INITIAL_PREDICTIONS.map((p) => ({
    ...p,
    contributingFactors: [...p.contributingFactors],
    featureAttributions: [...p.featureAttributions],
  }));
  private anomalies: MLDetectedAnomaly[] = INITIAL_ML_ANOMALIES.map((a) => ({
    ...a,
  }));

  private computeKPIs(): AIIntelligenceKPIs {
    const activePredictions = this.predictions.filter((p) => p.status === 'Active').length;
    const driftCount = this.models.filter((m) => m.status === 'Drift Warning').length;
    const avgPrecision =
      this.models.reduce((acc, m) => acc + m.precisionPct, 0) / this.models.length;

    return {
      ...AI_INTELLIGENCE_KPIS,
      activeModels: this.models.length,
      predictionPrecisionPct: Math.round(avgPrecision * 10) / 10,
      predictedFailures24h: activePredictions,
      detectedAnomaliesToday: this.anomalies.length + 5,
      driftWatchlistCount: driftCount,
    };
  }

  async getSnapshot(): Promise<AIIntelligenceSnapshot> {
    return simulateMockLatency(
      {
        kpis: this.computeKPIs(),
        performance14d: MODEL_PERFORMANCE_14D,
        riskHorizon24h: RISK_HORIZON_24H,
        anomalySeries: ANOMALY_SCORE_SERIES,
        models: this.models.map((m) => ({ ...m })),
        predictions: this.predictions.map((p) => ({ ...p })),
        anomalies: this.anomalies.map((a) => ({ ...a })),
      },
      110
    );
  }

  async updatePredictionStatus(
    predictionId: string,
    status: PredictionStatus
  ): Promise<AIIntelligenceSnapshot> {
    this.predictions = this.predictions.map((p) =>
      p.id === predictionId ? { ...p, status } : p
    );
    auditService.logEvent({
      user: 'Sarah Wilson',
      action: 'ML prediction reviewed',
      actionType: 'Update',
      module: 'AI Intelligence',
      resource: predictionId,
      description: `Updated forecast ${predictionId} status to ${status}.`,
    });
    return this.getSnapshot();
  }

  async updateAnomalyStatus(
    anomalyId: string,
    status: MLAnomalyStatus
  ): Promise<AIIntelligenceSnapshot> {
    this.anomalies = this.anomalies.map((a) =>
      a.id === anomalyId ? { ...a, status } : a
    );
    auditService.logEvent({
      user: 'Sarah Wilson',
      action: 'ML anomaly status updated',
      actionType: 'Update',
      module: 'AI Intelligence',
      resource: anomalyId,
      description: `Transitioned anomaly ${anomalyId} to ${status}.`,
    });
    return this.getSnapshot();
  }

  async retrainModel(modelId: string): Promise<AIIntelligenceSnapshot> {
    this.models = this.models.map((m) => {
      if (m.id !== modelId) return m;
      return {
        ...m,
        status: 'Nominal',
        driftPsi: 0.05,
        precisionPct: Math.min(98.5, Math.round((m.precisionPct + 1.4) * 10) / 10),
        recallPct: Math.min(97.8, Math.round((m.recallPct + 1.2) * 10) / 10),
        f1Score: Math.min(0.97, Math.round((m.f1Score + 0.02) * 100) / 100),
        lastRetrained: 'Just now (Simulated)',
      };
    });
    auditService.logEvent({
      user: 'Admin User',
      action: 'ML model retraining simulated',
      actionType: 'Execute',
      module: 'AI Intelligence',
      resource: modelId,
      description: `Completed simulated incremental retraining and reset drift PSI for ${modelId}.`,
    });
    return this.getSnapshot();
  }

  reflectResourceSpike(resourceLabel: string, utilizationPct: number): void {
    const newAnomaly: MLDetectedAnomaly = {
      id: `ANOM-${210 + this.anomalies.length}`,
      title: `Correlated ${resourceLabel} Anomaly (${utilizationPct}%)`,
      domain: 'Infrastructure',
      assetName: 'Silver Transformation Worker',
      modelName: 'Isolation Forest Infra Scorer',
      baselineExpected: '< 70%',
      observedValue: `${utilizationPct}%`,
      anomalyScore: 0.91,
      severity: 'Critical',
      detectedAt: 'Just now (Live Cross-Module)',
      status: 'Open',
      correlatedIncidentId: 'INC-1024',
    };
    this.anomalies = [newAnomaly, ...this.anomalies.filter((a) => a.title !== newAnomaly.title)];
  }

  injectDemoPredictions(): void {
    const demoPred: PredictiveForecastRecord = {
      id: 'PRED-DEMO-94',
      category: 'Pipeline Failure Prediction',
      headline: 'Customer Silver Transformation — 94% Failure Probability',
      affectedAsset: 'Customer Silver Transformation',
      summary: 'Memory pressure (88%) + 2.4x batch skew likely to trigger OOM failure.',
      confidencePct: 94,
      riskVariant: 'critical',
      horizonWindow: 'Next 2 hours',
      predictedAt: 'Demo Step 4',
      modelName: 'XGBoost Pipeline Failure Predictor',
      status: 'Active',
      correlatedIncidentId: 'INC-1024',
      recommendedAction: 'Reduce batch size from 10,000 to 2,500 rows and optimize transformation.',
      targetRoute: '/root-cause-analysis?incident=INC-1024',
      contributingFactors: [
        'Heap Memory Utilization spiked to 88% (48% attribution)',
        'Input Volume Burst +42% over 7-day baseline (31% attribution)',
        'Schema Drift & Duplicate Spike dropped quality to 87% (21% attribution)',
      ],
      featureAttributions: [
        { feature: 'Memory Pressure', weightPct: 48, direction: 'increases_risk', currentValue: '88%' },
        { feature: 'Data Volume Growth', weightPct: 31, direction: 'increases_risk', currentValue: '1.48M rows' },
        { feature: 'Quality Deterioration', weightPct: 21, direction: 'increases_risk', currentValue: '87% Score' },
      ],
    };
    this.predictions = [demoPred, ...this.predictions.filter((p) => p.id !== 'PRED-DEMO-94')];
    this.reflectResourceSpike('Memory Pressure (Demo)', 88);
    notificationService.pushNotification({
      title: 'ML prediction: High failure probability (94%)',
      message: 'Predictive engine flagged Customer Silver Transformation (OOM + data quality drop).',
      severity: 'critical',
      category: 'AI Intelligence',
      targetPath: '/ai-intelligence',
    });
  }

  applyDemoRecovery(): void {
    this.predictions = this.predictions.map((p) =>
      p.id === 'PRED-DEMO-94'
        ? { ...p, status: 'Mitigated', confidencePct: 12, riskVariant: 'healthy' }
        : p
    );
    this.anomalies = this.anomalies.map((a) =>
      a.detectedAt.includes('Cross-Module') || a.detectedAt.includes('Demo')
        ? { ...a, status: 'Mitigated' }
        : a
    );
  }

  resetDemoState(): void {
    this.models = INITIAL_ML_MODELS.map((m) => ({
      ...m,
      featureWeights: [...m.featureWeights],
    }));
    this.predictions = INITIAL_PREDICTIONS.map((p) => ({
      ...p,
      contributingFactors: [...p.contributingFactors],
      featureAttributions: [...p.featureAttributions],
    }));
    this.anomalies = INITIAL_ML_ANOMALIES.map((a) => ({ ...a }));
  }
}

export const aiIntelligenceService = new AIIntelligenceService();
