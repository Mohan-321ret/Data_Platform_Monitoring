import type { DemoScenarioState, DemoStepDefinition } from '@/src/types';
import { aiIntelligenceService } from './aiIntelligenceService';
import { auditService } from './auditService';
import { dataEngineeringService } from './dataEngineeringService';
import { dataQualityService } from './dataQualityService';
import { notificationService } from './notificationService';
import { operationsStore } from './operationsStore';
import { recoveryService } from './recoveryService';
import { resourceMonitoringService } from './resourceMonitoringService';

export const DEMO_STEPS: DemoStepDefinition[] = [
  {
    step: 1,
    title: 'Normal Operation',
    module: 'Command Center',
    summary:
      'Display healthy data sources, medallion pipelines, datasets, and baseline infrastructure telemetry.',
    highlights: [
      'Customer Silver Transformation: Active (5m nominal)',
      'Data Quality Score: 96.2% Healthy',
      'Cluster Memory: 64% · CPU: 58%',
    ],
    targetPath: '/dashboard',
  },
  {
    step: 2,
    title: 'Data Issue Injection',
    module: 'Data Quality',
    summary:
      'Inject simulated schema drift, missing records, and duplicate customer keys degrading dataset quality.',
    highlights: [
      'Schema drift detected on customer_raw',
      'Missing & duplicate records flagged (1,842 rows)',
      'Customer Silver quality dropped to 87%',
    ],
    targetPath: '/data-quality',
  },
  {
    step: 3,
    title: 'Infrastructure Issue Injection',
    module: 'Resource Intelligence',
    summary:
      'Simulate memory pressure and CPU surge during Customer Silver Transformation deduplication.',
    highlights: [
      'Memory utilization surged to 88% (14.1 / 16 GB)',
      'CPU utilization jumped to 88%',
      'Pipeline execution delayed from 5m to 12m',
    ],
    targetPath: '/resource-intelligence',
  },
  {
    step: 4,
    title: 'Predictive Intelligence',
    module: 'AI Intelligence',
    summary:
      'Generate high-risk pipeline failure forecast, resource anomaly, and data quality deterioration warning.',
    highlights: [
      'XGBoost failure probability: 94% Critical',
      'Correlated Memory Anomaly flagged (+24% deviation)',
      'Data quality deterioration warning published',
    ],
    targetPath: '/ai-intelligence',
  },
  {
    step: 5,
    title: 'Lineage Impact Analysis',
    module: 'Data Lineage',
    summary:
      'Trace downstream blast radius across Silver transformations, Gold marts, and BI consumers.',
    highlights: [
      'Affected Silver: customer_silver',
      'Affected Gold: customer_360, retention_cohort_gold',
      'Impacted Consumers: Executive KPI Dashboard, Churn ML Serving',
    ],
    targetPath: '/data-lineage',
  },
  {
    step: 6,
    title: 'Incident Creation',
    module: 'Incident Management',
    summary:
      'Automatically register high-severity operational incident INC-1024 with linked pipeline, dataset, and worker telemetry.',
    highlights: [
      'Incident INC-1024 elevated to Critical / Investigating',
      'Linked Pipeline: Customer Silver Transformation',
      'Assigned to Platform & Data Engineering on-call',
    ],
    targetPath: '/incidents?incident=INC-1024',
  },
  {
    step: 7,
    title: 'Root Cause Analysis',
    module: 'Root Cause Analysis',
    summary:
      'Correlate timeline evidence across pipeline logs, heap metrics, and volume surge.',
    highlights: [
      'Primary Root Cause: Memory pressure amplified by increased input data volume',
      'Confidence Score: 94% (Simulated)',
      'Evidence correlated across 4 telemetry modules',
    ],
    targetPath: '/root-cause-analysis?incident=INC-1024',
  },
  {
    step: 8,
    title: 'Recovery Recommendation',
    module: 'Recovery & Self-Healing',
    summary:
      'Stage controlled corrective recommendations grounded in confirmed RCA findings.',
    highlights: [
      'Option 1: Reduce batch size (10,000 -> 2,500 rows)',
      'Option 2: Optimize Silver deduplication transformation',
      'Option 3: Increase available worker heap capacity',
    ],
    targetPath: '/recovery?incident=INC-1024',
  },
  {
    step: 9,
    title: 'Human Approval Gate (Mandatory)',
    module: 'Approval Queue',
    summary:
      'Simulated governance policy blocks execution until an operator explicitly approves or rejects the recovery action.',
    highlights: [
      'Pending Approval: APR-401 (Reduce Batch Size)',
      'Requires human sign-off before simulated execution',
      'Use Approve or Reject controls below to proceed',
    ],
    targetPath: '/recovery?incident=INC-1024',
  },
  {
    step: 10,
    title: 'Simulated Recovery Execution',
    module: 'Recovery Simulator',
    summary:
      'Run the 7-stage controlled recovery simulation after human approval is granted.',
    highlights: [
      'Stages 1–7 executed cleanly in simulation sandbox',
      'Batch size reduced and Customer Silver pipeline retried',
      'Execution logs archived to Recovery History',
    ],
    targetPath: '/recovery?incident=INC-1024',
  },
  {
    step: 11,
    title: 'Post-Recovery Verification',
    module: 'Verification Parity',
    summary:
      'Validate before-and-after metrics against SLA targets across infrastructure, pipeline, and quality.',
    highlights: [
      'Memory: 88% -> 64% (Target <= 70%)',
      'Execution Time: 12 minutes -> 5 minutes',
      'Pipeline Status: Failed -> Successful · Quality: 87% -> 96%',
    ],
    targetPath: '/recovery?incident=INC-1024',
  },
  {
    step: 12,
    title: 'Final Resolution & Platform Sync',
    module: 'All Modules Synchronized',
    summary:
      'Resolve INC-1024 and synchronize Recovery History, Audit Logs, Notifications, Command Center KPIs, and Quality scores.',
    highlights: [
      'Incident INC-1024 marked Resolved',
      'Audit trail, notifications, and dashboard trust score updated',
      'Platform returned to healthy operational baseline',
    ],
    targetPath: '/dashboard',
  },
];

function nowShort(): string {
  return new Date().toISOString().slice(11, 19) + ' UTC';
}

class DemoScenarioService {
  private state: DemoScenarioState = {
    isActive: false,
    isRunning: false,
    isPaused: false,
    currentStep: 0,
    humanDecision: 'pending',
    completedSteps: [],
    eventFeed: [],
  };

  private listeners = new Set<() => void>();
  private timerId: number | null = null;

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  getState(): DemoScenarioState {
    return {
      ...this.state,
      completedSteps: [...this.state.completedSteps],
      eventFeed: [...this.state.eventFeed],
    };
  }

  private pushFeed(step: number, module: string, message: string): void {
    this.state.eventFeed = [
      { step, timestamp: nowShort(), module, message },
      ...this.state.eventFeed,
    ];
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  async startDemo(autoAdvance = false): Promise<void> {
    this.resetDemo(false);
    this.state = {
      isActive: true,
      isRunning: autoAdvance,
      isPaused: false,
      currentStep: 0,
      humanDecision: 'pending',
      completedSteps: [],
      eventFeed: [],
    };
    await this.executeStep(1);
    if (autoAdvance) {
      this.resumeAutoPlay();
    }
  }

  resumeAutoPlay(): void {
    this.stopTimer();
    this.state.isRunning = true;
    this.state.isPaused = false;
    this.emit();

    this.timerId = window.setInterval(() => {
      if (this.state.currentStep === 9 && this.state.humanDecision === 'pending') {
        // Mandatory Human Approval Gate — pause autoplay until operator decides!
        this.pauseDemo();
        return;
      }
      if (this.state.currentStep >= 12) {
        this.stopTimer();
        this.state.isRunning = false;
        this.emit();
        return;
      }
      void this.nextStep();
    }, 1800);
  }

  pauseDemo(): void {
    this.stopTimer();
    this.state.isRunning = false;
    this.state.isPaused = true;
    this.emit();
  }

  async nextStep(): Promise<void> {
    if (!this.state.isActive) {
      await this.startDemo(false);
      return;
    }
    if (this.state.currentStep === 9 && this.state.humanDecision !== 'approved') {
      // Cannot bypass Step 9 Human Approval
      this.pauseDemo();
      return;
    }
    if (this.state.currentStep < 12) {
      await this.executeStep(this.state.currentStep + 1);
    }
  }

  async approveStep9(): Promise<void> {
    if (!this.state.isActive) return;
    this.state.humanDecision = 'approved';
    await recoveryService.approveRecoveryAction('APR-401', 'Admin User (Demo Operator)');
    this.pushFeed(
      9,
      'Approval Queue',
      'Human operator approved APR-401 (Reduce Batch Size). Simulated recovery unlocked.'
    );
    this.emit();
    await this.executeStep(10);
  }

  async rejectStep9(reason = 'Deferred during demo review.'): Promise<void> {
    if (!this.state.isActive) return;
    this.state.humanDecision = 'rejected';
    await recoveryService.rejectRecoveryAction('APR-401', reason, 'Admin User (Demo Operator)');
    this.pauseDemo();
    this.pushFeed(
      9,
      'Approval Queue',
      `Human operator rejected APR-401: ${reason} Execution remains blocked.`
    );
    this.emit();
  }

  private async executeStep(stepNum: number): Promise<void> {
    this.state.currentStep = stepNum;
    if (!this.state.completedSteps.includes(stepNum)) {
      this.state.completedSteps = [...this.state.completedSteps, stepNum];
    }

    switch (stepNum) {
      case 1:
        dataEngineeringService.setDemoPipelineState('Normal');
        this.pushFeed(1, 'Command Center', 'Baseline verified: all pipelines and datasets operating normally.');
        auditService.logEvent({
          user: 'Demo Controller',
          action: 'Demo Step 1 — Normal baseline initialized',
          actionType: 'Execute',
          module: 'Command Center',
          resource: 'Platform Baseline',
          description: 'Initialized healthy baseline state across sources, pipelines, and metrics.',
        });
        break;

      case 2:
        dataQualityService.injectDemoDataIssues();
        this.pushFeed(2, 'Data Quality', 'Injected schema drift, missing rows, and duplicate customer keys (Score -> 87%).');
        auditService.logEvent({
          user: 'Demo Controller',
          action: 'Demo Step 2 — Data issue injected',
          actionType: 'Detect',
          module: 'Data Quality',
          resource: 'customer_silver',
          description: 'Simulated schema drift and record anomalies dropping quality score to 87%.',
          status: 'Warning',
        });
        break;

      case 3:
        resourceMonitoringService.injectDemoInfraIssue();
        dataEngineeringService.setDemoPipelineState('Degraded');
        this.pushFeed(3, 'Resource Intelligence', 'Injected 88% Memory & 88% CPU surge; Silver execution delayed to 12 minutes.');
        auditService.logEvent({
          user: 'Demo Controller',
          action: 'Demo Step 3 — Infrastructure pressure injected',
          actionType: 'Detect',
          module: 'Resource Intelligence',
          resource: 'worker-silver-03',
          description: 'Simulated memory spike (88%) and pipeline latency escalation (12m).',
          status: 'Warning',
        });
        break;

      case 4:
        aiIntelligenceService.injectDemoPredictions();
        this.pushFeed(4, 'AI Intelligence', 'Generated 94% pipeline failure prediction, resource anomaly, and quality warning.');
        auditService.logEvent({
          user: 'Demo Controller',
          action: 'Demo Step 4 — ML predictions generated',
          actionType: 'Detect',
          module: 'AI Intelligence',
          resource: 'PRED-DEMO-94',
          description: 'Adaptive ML engine surfaced 94% failure probability forecast.',
        });
        break;

      case 5:
        this.pushFeed(5, 'Data Lineage', 'Blast radius traced: customer_silver -> customer_360 -> Executive BI Dashboards.');
        auditService.logEvent({
          user: 'Demo Controller',
          action: 'Demo Step 5 — Lineage blast radius identified',
          actionType: 'Execute',
          module: 'Data Lineage',
          resource: 'ds-customer-silver',
          description: 'Identified affected Silver/Gold datasets and downstream BI consumers.',
        });
        break;

      case 6:
        operationsStore.updateState((draft) => {
          const inc = draft.incidents.find((i) => i.id === 'INC-1024');
          if (inc) {
            inc.severity = 'Critical';
            inc.status = 'Investigating';
          }
        });
        notificationService.pushNotification({
          title: 'Incident INC-1024 escalated (Critical)',
          message: 'Customer Silver Transformation memory & quality failure linked to downstream Gold BI.',
          severity: 'critical',
          category: 'Incident Management',
          targetPath: '/incidents?incident=INC-1024',
        });
        this.pushFeed(6, 'Incident Management', 'Created/escalated high-severity incident INC-1024.');
        break;

      case 7:
        operationsStore.updateState((draft) => {
          const inv = draft.investigations.find((i) => i.incidentId === 'INC-1024');
          if (inv) {
            inv.primaryRootCause =
              'Memory pressure amplified by increased input data volume (94% confidence).';
            inv.overallConfidencePct = 94;
          }
        });
        this.pushFeed(7, 'Root Cause Analysis', 'RCA finalized: Memory pressure amplified by increased input data volume (94% confidence).');
        break;

      case 8:
        this.pushFeed(8, 'Recovery & Self-Healing', 'Recommended batch size reduction (10,000 -> 2,500), transformation optimization, and worker scale.');
        break;

      case 9:
        this.pauseDemo();
        notificationService.pushNotification({
          title: 'Demo Approval Gate: Review APR-401',
          message: 'Step 9 requires explicit human approval before Step 10 simulated recovery executes.',
          severity: 'warning',
          category: 'Recovery & Self-Healing',
          targetPath: '/recovery?incident=INC-1024',
        });
        this.pushFeed(9, 'Approval Queue', 'Paused at mandatory Human Approval gate for APR-401.');
        break;

      case 10:
        await recoveryService.executeRecoverySimulation('HEAL-201', 'success');
        this.pushFeed(10, 'Recovery Simulator', '7-stage simulated recovery completed successfully.');
        break;

      case 11:
        resourceMonitoringService.applyDemoInfraRecovery();
        dataQualityService.applyDemoQualityRecovery();
        dataEngineeringService.setDemoPipelineState('Recovered');
        aiIntelligenceService.applyDemoRecovery();
        this.pushFeed(
          11,
          'Verification Parity',
          'Verified: Memory 88%->64%, Time 12m->5m, Status Failed->Successful, Quality 87%->96%.'
        );
        break;

      case 12:
        operationsStore.updateState((draft) => {
          const inc = draft.incidents.find((i) => i.id === 'INC-1024');
          if (inc) {
            inc.status = 'Resolved';
          }
        });
        auditService.logEvent({
          user: 'Demo Controller',
          action: 'Demo Step 12 — Incident resolved & platform synced',
          actionType: 'Resolve',
          module: 'Incident Management',
          resource: 'INC-1024',
          description: 'Completed full End-to-End demo cycle and synchronized all modules.',
        });
        notificationService.pushNotification({
          title: 'End-to-End Demo Resolution Complete',
          message: 'INC-1024 resolved; metrics, audit logs, and data quality restored to 96%.',
          severity: 'success',
          category: 'Command Center',
          targetPath: '/dashboard',
        });
        this.stopTimer();
        this.state.isRunning = false;
        this.pushFeed(12, 'All Modules', 'End-to-End Resolution complete across Dashboard, Incidents, Recovery, Quality & Audit Logs.');
        break;
    }

    this.emit();
  }

  resetDemo(emitChange = true): void {
    this.stopTimer();
    operationsStore.resetToInitialState();
    dataQualityService.resetDemoQualityState();
    resourceMonitoringService.resetAllSimulations();
    dataEngineeringService.resetDemoState();
    aiIntelligenceService.resetDemoState();
    auditService.resetDemoEvents();
    notificationService.resetNotifications();

    this.state = {
      isActive: false,
      isRunning: false,
      isPaused: false,
      currentStep: 0,
      humanDecision: 'pending',
      completedSteps: [],
      eventFeed: [],
    };
    if (emitChange) {
      this.emit();
    }
  }
}

export const demoScenarioService = new DemoScenarioService();
