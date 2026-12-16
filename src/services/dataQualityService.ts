import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';
import {
  DATASET_PROFILES,
  INITIAL_DATASET_QUALITY_RECORDS,
  INITIAL_QUALITY_ALERTS,
  INITIAL_QUALITY_DIMENSIONS,
  INITIAL_QUALITY_FAILURES,
  INITIAL_QUALITY_RULES,
  INITIAL_SCHEMA_DRIFT_HISTORY,
  INITIAL_SCHEMA_INTELLIGENCE,
  QUALITY_DISTRIBUTION_BUCKETS,
  QUALITY_OVERVIEW_METRICS,
  QUALITY_TREND_30D,
  TRUST_SCORE_SUMMARY,
} from '@/src/mock-data/dataQuality';
import type {
  AlertWorkflowStatus,
  DatasetProfile,
  DatasetQualityRecord,
  DatasetSchemaIntelligence,
  FailureWorkflowStatus,
  QualityAlert,
  QualityDimensionDetail,
  QualityDistributionBucket,
  QualityFailure,
  QualityOverviewMetrics,
  QualityRule,
  QualitySeverity,
  QualityModuleTrendPoint,
  RuleExecutionResult,
  SchemaChangeType,
  SchemaColumnDef,
  SchemaDriftEvent,
  SchemaDriftStatus,
  TrustScoreSummary,
} from '@/src/types';

export interface SimulateSchemaChangeInput {
  datasetName: string;
  changeType: 'Column Added' | 'Column Removed' | 'Data Type Changed' | 'Column Renamed' | 'Nullable Constraint Changed';
  columnName: string;
  newDataType?: string;
  newColumnName?: string;
  newNullable?: boolean;
  severity: QualitySeverity;
}

class DataQualityService {
  private datasets: DatasetQualityRecord[] = INITIAL_DATASET_QUALITY_RECORDS.map((d) => ({ ...d }));
  private dimensions: QualityDimensionDetail[] = INITIAL_QUALITY_DIMENSIONS.map((d) => ({ ...d }));
  private profiles: DatasetProfile[] = DATASET_PROFILES.map((p) => ({ ...p }));
  private rules: QualityRule[] = INITIAL_QUALITY_RULES.map((r) => ({ ...r }));
  private failures: QualityFailure[] = INITIAL_QUALITY_FAILURES.map((f) => ({ ...f }));
  private schemas: DatasetSchemaIntelligence[] = INITIAL_SCHEMA_INTELLIGENCE.map((s) => ({
    ...s,
    previousColumns: s.previousColumns.map((c) => ({ ...c })),
    currentColumns: s.currentColumns.map((c) => ({ ...c })),
    historyVersions: s.historyVersions.map((h) => ({
      ...h,
      columns: h.columns.map((c) => ({ ...c })),
    })),
  }));
  private driftHistory: SchemaDriftEvent[] = INITIAL_SCHEMA_DRIFT_HISTORY.map((e) => ({ ...e }));
  private alerts: QualityAlert[] = INITIAL_QUALITY_ALERTS.map((a) => ({ ...a }));

  async getOverview(): Promise<{
    metrics: QualityOverviewMetrics;
    trend30d: QualityModuleTrendPoint[];
    distribution: QualityDistributionBucket[];
    trustSummary: TrustScoreSummary;
  }> {
    return simulateMockLatency(
      {
        metrics: QUALITY_OVERVIEW_METRICS,
        trend30d: QUALITY_TREND_30D,
        distribution: QUALITY_DISTRIBUTION_BUCKETS,
        trustSummary: TRUST_SCORE_SUMMARY,
      },
      120
    );
  }

  async getDatasets(): Promise<DatasetQualityRecord[]> {
    return simulateMockLatency([...this.datasets], 100);
  }

  async getDimensions(): Promise<QualityDimensionDetail[]> {
    return simulateMockLatency([...this.dimensions], 100);
  }

  async getProfiles(): Promise<DatasetProfile[]> {
    return simulateMockLatency([...this.profiles], 100);
  }

  async getRules(): Promise<QualityRule[]> {
    return simulateMockLatency([...this.rules], 100);
  }

  async createRule(
    payload: Omit<
      QualityRule,
      'id' | 'lastStatus' | 'passRate' | 'passedCount' | 'failedCount' | 'lastRunAt'
    >
  ): Promise<QualityRule> {
    const newRule: QualityRule = {
      ...payload,
      id: `QR-${110 + this.rules.length}`,
      lastStatus: 'Passed',
      passRate: 99.6,
      passedCount: 124500,
      failedCount: 48,
      lastRunAt: 'Just now (Simulated)',
    };
    this.rules = [newRule, ...this.rules];
    auditService.logEvent({
      user: 'David Lee',
      action: 'Data quality rule added',
      actionType: 'Create',
      module: 'Data Quality',
      resource: `${newRule.id} (${newRule.name})`,
      description: `Added ${newRule.ruleType} rule on ${newRule.datasetName} (threshold ${newRule.thresholdPct}%).`,
    });
    return simulateMockLatency(newRule, 120);
  }

  async updateRule(
    id: string,
    payload: Partial<Omit<QualityRule, 'id'>>
  ): Promise<QualityRule> {
    let updatedRule: QualityRule | null = null;
    this.rules = this.rules.map((r) => {
      if (r.id === id) {
        updatedRule = { ...r, ...payload };
        return updatedRule;
      }
      return r;
    });
    if (!updatedRule) {
      throw new Error(`Rule ${id} not found`);
    }
    return simulateMockLatency(updatedRule, 100);
  }

  async toggleRuleEnabled(id: string): Promise<QualityRule> {
    let updatedRule: QualityRule | null = null;
    this.rules = this.rules.map((r) => {
      if (r.id === id) {
        updatedRule = { ...r, enabled: !r.enabled };
        return updatedRule;
      }
      return r;
    });
    if (!updatedRule) {
      throw new Error(`Rule ${id} not found`);
    }
    return simulateMockLatency(updatedRule, 80);
  }

  async deleteRule(id: string): Promise<void> {
    this.rules = this.rules.filter((r) => r.id !== id);
    return simulateMockLatency(undefined, 80);
  }

  async runSimulatedRuleCheck(id: string): Promise<RuleExecutionResult> {
    const target = this.rules.find((r) => r.id === id);
    if (!target) {
      throw new Error(`Rule ${id} not found`);
    }

    const total = Math.max(target.passedCount + target.failedCount, 50000);
    const shouldPass = target.failedCount === 0 || target.passRate >= target.thresholdPct;
    const simulatedFailed = shouldPass
      ? Math.min(target.failedCount, 12)
      : Math.max(18, Math.round(target.failedCount * 0.85));
    const simulatedPassed = total - simulatedFailed;
    const passRate = Number(((simulatedPassed / total) * 100).toFixed(2));
    const status: 'Passed' | 'Failed' = passRate >= target.thresholdPct ? 'Passed' : 'Failed';

    this.rules = this.rules.map((r) =>
      r.id === id
        ? {
            ...r,
            lastStatus: status,
            passRate,
            passedCount: simulatedPassed,
            failedCount: simulatedFailed,
            lastRunAt: 'Just now (Simulated)',
          }
        : r
    );

    const result: RuleExecutionResult = {
      ruleId: target.id,
      ruleName: target.name,
      datasetName: target.datasetName,
      executedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      durationMs: 240 + Math.floor(Math.random() * 380),
      recordsEvaluated: total,
      passedCount: simulatedPassed,
      failedCount: simulatedFailed,
      passRate,
      status,
      sampleFailedValues:
        simulatedFailed > 0
          ? [
              {
                rowRef: `row_${Math.floor(10000 + Math.random() * 90000)}`,
                actualValue: target.ruleType === 'Not Null' ? 'NULL' : 'INVALID_TOKEN',
                expected: target.expression,
              },
              {
                rowRef: `row_${Math.floor(10000 + Math.random() * 90000)}`,
                actualValue: target.ruleType === 'Range' ? '-42.00' : 'OUT_OF_DOMAIN',
                expected: target.expression,
              },
            ]
          : [],
    };

    return simulateMockLatency(result, 240);
  }

  async getFailures(): Promise<QualityFailure[]> {
    return simulateMockLatency([...this.failures], 100);
  }

  async updateFailureStatus(
    id: string,
    status: FailureWorkflowStatus
  ): Promise<QualityFailure> {
    let updated: QualityFailure | null = null;
    this.failures = this.failures.map((f) => {
      if (f.id === id) {
        updated = { ...f, status };
        return updated;
      }
      return f;
    });
    if (!updated) throw new Error(`Failure ${id} not found`);
    return simulateMockLatency(updated, 90);
  }

  async assignFailureOwner(id: string, owner: string): Promise<QualityFailure> {
    let updated: QualityFailure | null = null;
    this.failures = this.failures.map((f) => {
      if (f.id === id) {
        updated = {
          ...f,
          owner,
          status: f.status === 'Open' ? 'Investigating' : f.status,
        };
        return updated;
      }
      return f;
    });
    if (!updated) throw new Error(`Failure ${id} not found`);
    return simulateMockLatency(updated, 90);
  }

  async getSchemas(): Promise<DatasetSchemaIntelligence[]> {
    return simulateMockLatency(
      this.schemas.map((s) => ({
        ...s,
        previousColumns: [...s.previousColumns],
        currentColumns: [...s.currentColumns],
        historyVersions: [...s.historyVersions],
      })),
      100
    );
  }

  async getDriftHistory(): Promise<SchemaDriftEvent[]> {
    return simulateMockLatency([...this.driftHistory], 100);
  }

  async updateDriftEventStatus(
    id: string,
    status: SchemaDriftStatus
  ): Promise<SchemaDriftEvent> {
    let updated: SchemaDriftEvent | null = null;
    this.driftHistory = this.driftHistory.map((e) => {
      if (e.id === id) {
        updated = {
          ...e,
          status,
          linkedIncidentId:
            status === 'Incident Created'
              ? e.linkedIncidentId ?? `INC-${4200 + this.driftHistory.length}`
              : e.linkedIncidentId,
        };
        return updated;
      }
      return e;
    });
    if (!updated) throw new Error(`Drift event ${id} not found`);
    return simulateMockLatency(updated, 90);
  }

  async simulateSchemaChange(
    input: SimulateSchemaChangeInput
  ): Promise<{ schema: DatasetSchemaIntelligence; event: SchemaDriftEvent }> {
    const target = this.schemas.find((s) => s.datasetName === input.datasetName);
    if (!target) {
      throw new Error(`Schema for ${input.datasetName} not found`);
    }

    const previousSnapshot = target.currentColumns.map((col) => ({
      ...col,
      changeTag: undefined,
      previousDataType: undefined,
      previousName: undefined,
      previousNullable: undefined,
    }));

    let nextColumns: SchemaColumnDef[] = previousSnapshot.map((col) => ({ ...col }));
    let previousValue = '';
    let newValue = '';
    let columnLabel = input.columnName;

    if (input.changeType === 'Column Added') {
      const dtype = input.newDataType?.trim() || 'VARCHAR(64)';
      const nullable = input.newNullable ?? true;
      nextColumns.push({
        name: input.columnName,
        dataType: dtype,
        nullable,
        description: 'Simulated column addition via Schema Drift Simulator',
        changeTag: 'Column Added',
      });
      previousValue = `Not present (${target.currentVersion})`;
      newValue = `${input.columnName} ${dtype} ${nullable ? 'NULL' : 'NOT NULL'}`;
    } else if (input.changeType === 'Column Removed') {
      const removed = nextColumns.find((c) => c.name === input.columnName);
      previousValue = removed
        ? `${removed.dataType} ${removed.nullable ? 'NULL' : 'NOT NULL'}`
        : 'Present';
      newValue = 'Removed from schema';
      nextColumns = nextColumns.map((c) =>
        c.name === input.columnName ? { ...c, changeTag: 'Column Removed' } : c
      );
    } else if (input.changeType === 'Data Type Changed') {
      const dtype = input.newDataType?.trim() || 'VARCHAR(128)';
      const existing = nextColumns.find((c) => c.name === input.columnName);
      previousValue = existing?.dataType ?? 'STRING';
      newValue = dtype;
      nextColumns = nextColumns.map((c) =>
        c.name === input.columnName
          ? {
              ...c,
              previousDataType: c.dataType,
              dataType: dtype,
              changeTag: 'Data Type Changed',
            }
          : c
      );
    } else if (input.changeType === 'Column Renamed') {
      const renamedTo = input.newColumnName?.trim() || `${input.columnName}_v2`;
      columnLabel = `${input.columnName} -> ${renamedTo}`;
      previousValue = input.columnName;
      newValue = renamedTo;
      nextColumns = nextColumns.map((c) =>
        c.name === input.columnName
          ? {
              ...c,
              previousName: c.name,
              name: renamedTo,
              changeTag: 'Column Renamed',
            }
          : c
      );
    } else if (input.changeType === 'Nullable Constraint Changed') {
      const existing = nextColumns.find((c) => c.name === input.columnName);
      const nextNullable = input.newNullable ?? !(existing?.nullable ?? true);
      previousValue = existing?.nullable ? 'NULLABLE' : 'NOT NULL';
      newValue = nextNullable ? 'NULLABLE' : 'NOT NULL';
      nextColumns = nextColumns.map((c) =>
        c.name === input.columnName
          ? {
              ...c,
              previousNullable: c.nullable,
              nullable: nextNullable,
              changeTag: 'Nullable Constraint Changed',
            }
          : c
      );
    }

    const versionParts = target.currentVersion.replace('v', '').split('.');
    const major = Number(versionParts[0] || 1);
    const minor = Number(versionParts[1] || 0) + 1;
    const nextVersion = `v${major}.${minor}`;
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    const updatedSchema: DatasetSchemaIntelligence = {
      ...target,
      previousVersion: target.currentVersion,
      currentVersion: nextVersion,
      driftStatus: 'Drift Detected',
      driftSeverity: input.severity,
      lastScannedAt: 'Just now (Simulated)',
      previousColumns: previousSnapshot,
      currentColumns: nextColumns,
      historyVersions: [
        {
          version: nextVersion,
          capturedAt: timestamp,
          note: `Simulated ${input.changeType}: ${columnLabel}`,
          columns: nextColumns.map((c) => ({ ...c })),
        },
        ...target.historyVersions,
      ],
    };

    this.schemas = this.schemas.map((s) =>
      s.datasetName === input.datasetName ? updatedSchema : s
    );

    const event: SchemaDriftEvent = {
      id: `SD-${1001 + this.driftHistory.length}`,
      datasetName: input.datasetName,
      changeType: input.changeType as SchemaChangeType,
      columnName: columnLabel,
      previousValue,
      newValue,
      severity: input.severity,
      detectedAt: timestamp,
      status: 'Pending Review',
      impactSummary: `Frontend simulation of ${input.changeType} on ${input.datasetName}.${input.columnName}.`,
      simulated: true,
    };

    this.driftHistory = [event, ...this.driftHistory];

    return simulateMockLatency({ schema: updatedSchema, event }, 180);
  }

  async getAlerts(): Promise<QualityAlert[]> {
    return simulateMockLatency([...this.alerts], 100);
  }

  async updateAlertStatus(
    id: string,
    status: AlertWorkflowStatus
  ): Promise<QualityAlert> {
    let updated: QualityAlert | null = null;
    this.alerts = this.alerts.map((a) => {
      if (a.id === id) {
        updated = { ...a, status };
        return updated;
      }
      return a;
    });
    if (!updated) throw new Error(`Alert ${id} not found`);
    return simulateMockLatency(updated, 80);
  }

  recordPipelineQualityImpact(
    pipelineName: string,
    targetDataset: string,
    status: 'Successful' | 'Failed'
  ): void {
    const delta = status === 'Failed' ? -4.2 : 0.4;
    this.datasets = this.datasets.map((ds) => {
      if (
        ds.datasetName.toLowerCase().includes(targetDataset.toLowerCase()) ||
        pipelineName.toLowerCase().includes('customer') && ds.datasetName === 'customer_silver'
      ) {
        const nextScore = Math.max(72, Math.min(99.8, Number((ds.qualityScore + delta).toFixed(1))));
        return {
          ...ds,
          qualityScore: nextScore,
          tier: nextScore >= 95 ? 'Excellent' : nextScore >= 90 ? 'Good' : nextScore >= 85 ? 'Warning' : 'Critical',
          lastChecked: 'Just now (Pipeline Run)',
        };
      }
      return ds;
    });

    if (status === 'Failed') {
      notificationService.pushNotification({
        title: `Data quality score dropped (${targetDataset})`,
        message: `Pipeline "${pipelineName}" failed; downstream quality checks flagged anomalies.`,
        severity: 'warning',
        category: 'Data Quality',
        targetPath: '/data-quality',
      });
    }
  }

  injectDemoDataIssues(): void {
    this.datasets = this.datasets.map((ds) =>
      ds.datasetName === 'customer_silver'
        ? {
            ...ds,
            qualityScore: 87.0,
            completeness: 89.2,
            uniqueness: 85.4,
            tier: 'Warning',
            failedRuleCount: ds.failedRuleCount + 3,
            lastChecked: 'Just now (Demo Step 2)',
          }
        : ds
    );
    const demoFailure: QualityFailure = {
      id: `QF-DEMO-${Date.now().toString().slice(-3)}`,
      datasetName: 'customer_silver',
      layer: 'Silver',
      ruleId: 'QR-DEMO-1',
      ruleName: 'Missing & Duplicate Customer Keys',
      dimension: 'completeness',
      severity: 'Critical',
      failedRecords: 1842,
      detectedAt: 'Just now (Demo Step 2)',
      status: 'Open',
      owner: 'Alex Morgan',
      description: 'Upstream schema drift & missing records in customer_raw ingestion.',
      affectedColumns: ['email', 'customer_id'],
      expectedValue: '0 nulls / unique customer_id',
      actualObserved: '1,120 null emails · 722 duplicate keys',
      businessImpact: 'Downstream Customer 360 and Churn ML Serving integrity impacted.',
      suggestedAction: 'Deduplicate customer_id keys and backfill missing email fields.',
      sampleFailedRecords: [
        { customer_id: 'C-88412', email: null },
        { customer_id: 'C-88412', email: 'dup@example.com' },
      ],
    };
    this.failures = [demoFailure, ...this.failures];
    notificationService.pushNotification({
      title: 'Schema drift & quality drop detected (87%)',
      message: 'Customer dataset experienced schema drift, missing records, and duplicates.',
      severity: 'critical',
      category: 'Data Quality',
      targetPath: '/data-quality',
    });
  }

  applyDemoQualityRecovery(): void {
    this.datasets = this.datasets.map((ds) =>
      ds.datasetName === 'customer_silver'
        ? {
            ...ds,
            qualityScore: 96.0,
            completeness: 97.4,
            uniqueness: 98.1,
            tier: 'Excellent',
            failedRuleCount: 0,
            lastChecked: 'Just now (Verified)',
          }
        : ds
    );
    this.failures = this.failures.map((f) =>
      f.id.startsWith('QF-DEMO') ? { ...f, status: 'Resolved' } : f
    );
  }

  resetDemoQualityState(): void {
    this.datasets = INITIAL_DATASET_QUALITY_RECORDS.map((d) => ({ ...d }));
    this.failures = INITIAL_QUALITY_FAILURES.map((f) => ({ ...f }));
    this.rules = INITIAL_QUALITY_RULES.map((r) => ({ ...r }));
    this.driftHistory = INITIAL_SCHEMA_DRIFT_HISTORY.map((e) => ({ ...e }));
    this.alerts = INITIAL_QUALITY_ALERTS.map((a) => ({ ...a }));
  }
}

export const dataQualityService = new DataQualityService();
