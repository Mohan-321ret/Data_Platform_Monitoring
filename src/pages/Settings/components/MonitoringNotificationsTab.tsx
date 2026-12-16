import { useState } from 'react';
import { Bell, Gauge, Save } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { MonitoringThresholds, NotificationPreferenceItem } from '@/src/types';

interface NotificationPreferencesTabProps {
  preferences: NotificationPreferenceItem[];
  onSavePreferences: (next: NotificationPreferenceItem[]) => Promise<void>;
}

export function NotificationPreferencesTab({
  preferences,
  onSavePreferences,
}: NotificationPreferencesTabProps) {
  const [draft, setDraft] = useState<NotificationPreferenceItem[]>(preferences);
  const [saving, setSaving] = useState(false);

  const toggle = (id: string, field: 'emailEnabled' | 'inAppEnabled') => {
    setDraft((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: !item[field] } : item
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSavePreferences(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Bell className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Notification Channel Preferences</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Configure email and in-app delivery channels for each platform operational event category.
          </p>
        </div>
        <Button size="sm" onClick={() => void handleSave()} disabled={saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
        </Button>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {draft.map((pref) => (
          <div
            key={pref.id}
            className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
          >
            <div className="max-w-xl">
              <div className="font-semibold text-[var(--text-primary)]">{pref.label}</div>
              <div className="text-[11px] text-[var(--text-secondary)]">{pref.description}</div>
            </div>

            <div className="flex items-center gap-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pref.emailEnabled}
                  onChange={() => toggle(pref.id, 'emailEnabled')}
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span className="text-[var(--text-secondary)]">Email</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pref.inAppEnabled}
                  onChange={() => toggle(pref.id, 'inAppEnabled')}
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span className="text-[var(--text-secondary)]">In-App</span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MonitoringConfigTabProps {
  thresholds: MonitoringThresholds;
  onSaveThresholds: (next: MonitoringThresholds) => Promise<void>;
}

export function MonitoringConfigTab({
  thresholds,
  onSaveThresholds,
}: MonitoringConfigTabProps) {
  const [form, setForm] = useState<MonitoringThresholds>(thresholds);
  const [saving, setSaving] = useState(false);

  const numField = (key: keyof MonitoringThresholds, val: string) => {
    const parsed = Number(val);
    if (!Number.isNaN(parsed)) {
      setForm((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveThresholds(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Gauge className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Monitoring Threshold Configuration</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Adjust resource, data quality, and pipeline thresholds. Resource warning/critical thresholds propagate directly to Resource Intelligence.
          </p>
        </div>
        <Button type="submit" size="sm" disabled={saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Applying...' : 'Save & Apply Thresholds'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Resource Thresholds */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="border-b border-[var(--border-subtle)] pb-2 text-sm font-semibold text-[var(--text-primary)]">
            Resource Thresholds
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">CPU Warning (%)</span>
              <Input
                type="number"
                value={form.cpuWarningPct}
                onChange={(e) => numField('cpuWarningPct', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">CPU Critical (%)</span>
              <Input
                type="number"
                value={form.cpuCriticalPct}
                onChange={(e) => numField('cpuCriticalPct', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">Memory Warning (%)</span>
              <Input
                type="number"
                value={form.memoryWarningPct}
                onChange={(e) => numField('memoryWarningPct', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">Memory Critical (%)</span>
              <Input
                type="number"
                value={form.memoryCriticalPct}
                onChange={(e) => numField('memoryCriticalPct', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">Disk Warning (%)</span>
              <Input
                type="number"
                value={form.diskWarningPct}
                onChange={(e) => numField('diskWarningPct', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">Disk Critical (%)</span>
              <Input
                type="number"
                value={form.diskCriticalPct}
                onChange={(e) => numField('diskCriticalPct', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">Network Warn (Mbps)</span>
              <Input
                type="number"
                value={form.networkWarningMbps}
                onChange={(e) => numField('networkWarningMbps', e.target.value)}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">Network Crit (Mbps)</span>
              <Input
                type="number"
                value={form.networkCriticalMbps}
                onChange={(e) => numField('networkCriticalMbps', e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* Data Thresholds */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="border-b border-[var(--border-subtle)] pb-2 text-sm font-semibold text-[var(--text-primary)]">
            Data Quality Thresholds
          </div>
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Minimum Data Quality Score (%)
              </span>
              <Input
                type="number"
                step="0.5"
                value={form.minDataQualityScore}
                onChange={(e) => numField('minDataQualityScore', e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Maximum Missing-Record Percentage (%)
              </span>
              <Input
                type="number"
                step="0.1"
                value={form.maxMissingRecordPct}
                onChange={(e) => numField('maxMissingRecordPct', e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Maximum Duplicate-Record Percentage (%)
              </span>
              <Input
                type="number"
                step="0.1"
                value={form.maxDuplicateRecordPct}
                onChange={(e) => numField('maxDuplicateRecordPct', e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Data Freshness Limit (minutes)
              </span>
              <Input
                type="number"
                value={form.dataFreshnessLimitMin}
                onChange={(e) => numField('dataFreshnessLimitMin', e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* Pipeline Thresholds */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="border-b border-[var(--border-subtle)] pb-2 text-sm font-semibold text-[var(--text-primary)]">
            Pipeline Thresholds
          </div>
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Maximum Execution Duration (minutes)
              </span>
              <Input
                type="number"
                value={form.maxPipelineDurationMin}
                onChange={(e) => numField('maxPipelineDurationMin', e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Default Retry Count
              </span>
              <Input
                type="number"
                value={form.pipelineRetryCount}
                onChange={(e) => numField('pipelineRetryCount', e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--text-secondary)]">
                Failure Notification Threshold (runs)
              </span>
              <Input
                type="number"
                value={form.failureNotificationThreshold}
                onChange={(e) => numField('failureNotificationThreshold', e.target.value)}
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
