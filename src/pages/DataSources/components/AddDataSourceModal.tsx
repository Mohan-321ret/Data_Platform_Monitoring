import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  Globe,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Input } from '@/src/components/ui/input';
import { dataSourceService } from '@/src/services/dataSourceService';
import type {
  ConnectionTestResult,
  DataSource,
  DataSourceType,
  NewDataSourceInput,
  RestAuthType,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { FileUploadZone, type UploadedFileMeta } from './FileUploadZone';

interface AddDataSourceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSourceRegistered: (created: DataSource) => void;
}

interface ConnectorOption {
  type: DataSourceType;
  label: string;
  description: string;
  icon: typeof Database;
}

const CONNECTOR_OPTIONS: ConnectorOption[] = [
  {
    type: 'PostgreSQL',
    label: 'PostgreSQL',
    description: 'Connect to operational Postgres databases and read replicas.',
    icon: Database,
  },
  {
    type: 'MySQL',
    label: 'MySQL',
    description: 'Ingest transactional schemas from MySQL 5.7+ / 8.0 instances.',
    icon: Database,
  },
  {
    type: 'REST API',
    label: 'REST API',
    description: 'Poll structured JSON endpoints with configurable auth headers.',
    icon: Globe,
  },
  {
    type: 'CSV',
    label: 'CSV Upload',
    description: 'Import delimited flat files directly from local workspace.',
    icon: FileText,
  },
  {
    type: 'Excel',
    label: 'Excel Upload',
    description: 'Parse structured .xls and .xlsx workbooks into tabular datasets.',
    icon: FileSpreadsheet,
  },
];

const STEPS = [
  { num: 1, label: 'Select Type' },
  { num: 2, label: 'Configure' },
  { num: 3, label: 'Test Connection' },
  { num: 4, label: 'Review & Register' },
];

export function AddDataSourceModal({
  open,
  onOpenChange,
  onSourceRegistered,
}: AddDataSourceModalProps) {
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<DataSourceType>('PostgreSQL');

  // Form state (credentials stay transient in component memory only)
  const [name, setName] = useState('');
  const [host, setHost] = useState('localhost');
  const [port, setPort] = useState('5432');
  const [database, setDatabase] = useState('');
  const [schema, setSchema] = useState('public');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [baseUrl, setBaseUrl] = useState('https://api.example.com');
  const [endpoint, setEndpoint] = useState('/v1/records');
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST'>('GET');
  const [authType, setAuthType] = useState<RestAuthType>('API Key');
  const [apiKey, setApiKey] = useState('');
  const [headers, setHeaders] = useState('Accept: application/json');

  const [uploadedFile, setUploadedFile] = useState<UploadedFileMeta | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetWizard = () => {
    setStep(1);
    setSelectedType('PostgreSQL');
    setName('');
    setHost('localhost');
    setPort('5432');
    setDatabase('');
    setSchema('public');
    setUsername('');
    setPassword('');
    setBaseUrl('https://api.example.com');
    setEndpoint('/v1/records');
    setHttpMethod('GET');
    setAuthType('API Key');
    setApiKey('');
    setHeaders('Accept: application/json');
    setUploadedFile(null);
    setErrors({});
    setIsTesting(false);
    setTestResult(null);
    setIsSubmitting(false);
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetWizard();
    }
    onOpenChange(nextOpen);
  };

  const handleSelectType = (type: DataSourceType) => {
    setSelectedType(type);
    setErrors({});
    setTestResult(null);
    if (type === 'PostgreSQL') {
      setPort('5432');
    } else if (type === 'MySQL') {
      setPort('3306');
    }
  };

  const validateStep2 = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!name.trim()) {
      nextErrors.name = 'Connection name is required.';
    }

    if (selectedType === 'PostgreSQL' || selectedType === 'MySQL') {
      if (!host.trim()) nextErrors.host = 'Host is required.';
      const parsedPort = Number(port);
      if (!port.trim() || Number.isNaN(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
        nextErrors.port = 'Valid port (1–65535) is required.';
      }
      if (!database.trim()) nextErrors.database = 'Database name is required.';
      if (!username.trim()) nextErrors.username = 'Username is required.';
      if (!password.trim()) nextErrors.password = 'Password is required for validation.';
    } else if (selectedType === 'REST API') {
      if (!baseUrl.trim() || !/^https?:\/\/.+/.test(baseUrl.trim())) {
        nextErrors.baseUrl = 'Valid http:// or https:// Base URL is required.';
      }
      if (!endpoint.trim()) {
        nextErrors.endpoint = 'Endpoint path is required.';
      }
      if (authType !== 'None' && !apiKey.trim()) {
        nextErrors.apiKey = `${authType} credential is required when auth is enabled.`;
      }
    } else {
      if (!uploadedFile) {
        nextErrors.file = `Please upload a valid ${selectedType} file before continuing.`;
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (validateStep2()) {
        setStep(3);
      }
      return;
    }
    if (step === 3) {
      setStep(4);
    }
  };

  const handleRunTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const cleanHost = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      const result = await dataSourceService.testConnection({
        name: name.trim(),
        type: selectedType,
        host: host.trim(),
        port: Number(port) || undefined,
        database: database.trim(),
        baseUrl: baseUrl.trim(),
        endpoint: `${cleanHost}${cleanEndpoint}`,
        fileName: uploadedFile?.name,
      });
      setTestResult(result);
    } finally {
      setIsTesting(false);
    }
  };

  const handleRegister = async () => {
    setIsSubmitting(true);
    try {
      const cleanHost = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

      const payload: NewDataSourceInput = {
        name: name.trim(),
        type: selectedType,
      };

      if (selectedType === 'PostgreSQL' || selectedType === 'MySQL') {
        payload.host = host.trim();
        payload.port = Number(port);
        payload.database = database.trim();
        payload.schema = schema.trim() || undefined;
        payload.username = username.trim();
      } else if (selectedType === 'REST API') {
        payload.baseUrl = baseUrl.trim();
        payload.endpoint = `${cleanHost}${cleanEndpoint}`;
        payload.httpMethod = httpMethod;
        payload.authType = authType;
        payload.headers = headers.trim() || undefined;
      } else if (uploadedFile) {
        payload.fileName = uploadedFile.name;
        payload.fileSizeBytes = uploadedFile.sizeBytes;
      }

      const created = await dataSourceService.addDataSource(payload);
      onSourceRegistered(created.source);
      handleClose(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Data Source</DialogTitle>
          <DialogDescription>
            Register a new enterprise data connector using simulated frontend validation.
          </DialogDescription>
        </DialogHeader>

        {/* Stepper Indicator */}
        <nav aria-label="Registration steps" className="border-y border-[var(--border-subtle)] py-3">
          <ol className="grid grid-cols-4 gap-2">
            {STEPS.map((item) => {
              const isCurrent = step === item.num;
              const isCompleted = step > item.num;
              return (
                <li key={item.num} className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold',
                      isCurrent
                        ? 'bg-[var(--accent-primary)] text-white'
                        : isCompleted
                        ? 'bg-[var(--status-success-soft)] text-[var(--status-success)]'
                        : 'bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]'
                    )}
                  >
                    {isCompleted ? '✓' : item.num}
                  </span>
                  <span
                    className={cn(
                      'truncate text-xs font-medium',
                      isCurrent
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    )}
                  >
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Step 1: Select Source Type */}
        {step === 1 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CONNECTOR_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedType === option.type;
              return (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => handleSelectType(option.type)}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer',
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]/40'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-md border',
                      isSelected
                        ? 'border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]'
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {option.label}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 2: Configure Connection */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="ds-name" className="text-xs font-medium text-[var(--text-secondary)]">
                Connection Name *
              </label>
              <Input
                id="ds-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`e.g. ${selectedType === 'REST API' ? 'Order Events API' : 'Analytics Warehouse'}`}
              />
              {errors.name && (
                <p className="text-xs text-[var(--status-error)]">{errors.name}</p>
              )}
            </div>

            {(selectedType === 'PostgreSQL' || selectedType === 'MySQL') && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="ds-host" className="text-xs font-medium text-[var(--text-secondary)]">
                    Host *
                  </label>
                  <Input
                    id="ds-host"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="db.internal.enterprise"
                  />
                  {errors.host && (
                    <p className="text-xs text-[var(--status-error)]">{errors.host}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ds-port" className="text-xs font-medium text-[var(--text-secondary)]">
                    Port *
                  </label>
                  <Input
                    id="ds-port"
                    type="number"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                  />
                  {errors.port && (
                    <p className="text-xs text-[var(--status-error)]">{errors.port}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ds-db" className="text-xs font-medium text-[var(--text-secondary)]">
                    Database Name *
                  </label>
                  <Input
                    id="ds-db"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                    placeholder="customer_db"
                  />
                  {errors.database && (
                    <p className="text-xs text-[var(--status-error)]">{errors.database}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ds-schema" className="text-xs font-medium text-[var(--text-secondary)]">
                    Schema (optional)
                  </label>
                  <Input
                    id="ds-schema"
                    value={schema}
                    onChange={(e) => setSchema(e.target.value)}
                    placeholder="public"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ds-user" className="text-xs font-medium text-[var(--text-secondary)]">
                    Username *
                  </label>
                  <Input
                    id="ds-user"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="svc_datatrust_ro"
                  />
                  {errors.username && (
                    <p className="text-xs text-[var(--status-error)]">{errors.username}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ds-pass" className="text-xs font-medium text-[var(--text-secondary)]">
                    Password * (not stored)
                  </label>
                  <Input
                    id="ds-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                  />
                  {errors.password && (
                    <p className="text-xs text-[var(--status-error)]">{errors.password}</p>
                  )}
                </div>
              </div>
            )}

            {selectedType === 'REST API' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="rest-url" className="text-xs font-medium text-[var(--text-secondary)]">
                    Base URL *
                  </label>
                  <Input
                    id="rest-url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="https://api.example.com"
                  />
                  {errors.baseUrl && (
                    <p className="text-xs text-[var(--status-error)]">{errors.baseUrl}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rest-endpoint" className="text-xs font-medium text-[var(--text-secondary)]">
                    Endpoint Path *
                  </label>
                  <Input
                    id="rest-endpoint"
                    value={endpoint}
                    onChange={(e) => setEndpoint(e.target.value)}
                    placeholder="/v1/inventory"
                  />
                  {errors.endpoint && (
                    <p className="text-xs text-[var(--status-error)]">{errors.endpoint}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rest-method" className="text-xs font-medium text-[var(--text-secondary)]">
                    HTTP Method
                  </label>
                  <select
                    id="rest-method"
                    value={httpMethod}
                    onChange={(e) => setHttpMethod(e.target.value as 'GET' | 'POST')}
                    className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:border-[var(--accent-primary)]"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rest-auth" className="text-xs font-medium text-[var(--text-secondary)]">
                    Authentication Type
                  </label>
                  <select
                    id="rest-auth"
                    value={authType}
                    onChange={(e) => setAuthType(e.target.value as RestAuthType)}
                    className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:border-[var(--accent-primary)]"
                  >
                    <option value="None">None</option>
                    <option value="API Key">API Key</option>
                    <option value="Bearer Token">Bearer Token</option>
                    <option value="Basic Auth">Basic Auth</option>
                  </select>
                </div>

                {authType !== 'None' && (
                  <div className="space-y-1.5">
                    <label htmlFor="rest-key" className="text-xs font-medium text-[var(--text-secondary)]">
                      {authType} Value * (not stored)
                    </label>
                    <Input
                      id="rest-key"
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter simulated token"
                    />
                    {errors.apiKey && (
                      <p className="text-xs text-[var(--status-error)]">{errors.apiKey}</p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="rest-headers" className="text-xs font-medium text-[var(--text-secondary)]">
                    Headers (optional)
                  </label>
                  <Input
                    id="rest-headers"
                    value={headers}
                    onChange={(e) => setHeaders(e.target.value)}
                    placeholder="Accept: application/json"
                  />
                </div>
              </div>
            )}

            {(selectedType === 'CSV' || selectedType === 'Excel') && (
              <div className="space-y-2">
                <FileUploadZone
                  acceptedMode={selectedType === 'CSV' ? 'csv' : 'excel'}
                  selectedFile={uploadedFile}
                  onFileSelected={(meta) => {
                    setUploadedFile(meta);
                    if (meta && !name.trim()) {
                      setName(meta.name.replace(/\.[^.]+$/, ''));
                    }
                    setErrors((prev) => ({ ...prev, file: '' }));
                  }}
                />
                {errors.file && (
                  <p className="text-xs text-[var(--status-error)]">{errors.file}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Test Connection */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {name} ({selectedType})
                </div>
                <StatusBadge status="info" label="Simulated Test Mode" />
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Run a simulated connection verification check on the entered parameters. Tip:
                hosts containing &ldquo;invalid&rdquo; or &ldquo;fail&rdquo; demonstrate simulated failure handling.
              </p>
              <div className="pt-2">
                <Button type="button" onClick={handleRunTest} disabled={isTesting}>
                  {isTesting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Testing Connection...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Test Connection</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {testResult && (
              <div
                className={cn(
                  'rounded-lg border p-4 space-y-2',
                  testResult.success
                    ? 'border-[var(--status-success)]/40 bg-[var(--status-success-soft)]'
                    : 'border-[var(--status-error)]/40 bg-[var(--status-error-soft)]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-sm font-semibold',
                      testResult.success
                        ? 'text-[var(--status-success)]'
                        : 'text-[var(--status-error)]'
                    )}
                  >
                    {testResult.success ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {testResult.success
                        ? 'Connection Test Passed'
                        : 'Connection Test Failed'}
                    </span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                    {testResult.latencyMs} ms
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  {testResult.message}
                </p>
                {testResult.serverInfo && (
                  <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Target: {testResult.serverInfo} · Tested at {testResult.testedAt}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Review and Register */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-4">
              <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Configuration Summary
                </span>
                <StatusBadge
                  status={testResult?.success ? 'healthy' : 'info'}
                  label={testResult?.success ? 'Test Verified' : 'Ready to Register'}
                />
              </div>

              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--text-muted)]">Connection Name</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{name}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Connector Type</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{selectedType}</dd>
                </div>

                {(selectedType === 'PostgreSQL' || selectedType === 'MySQL') && (
                  <>
                    <div>
                      <dt className="text-[var(--text-muted)]">Host &amp; Port</dt>
                      <dd className="mt-0.5 font-mono text-[var(--text-primary)]">
                        {host}:{port}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Database / Schema</dt>
                      <dd className="mt-0.5 font-mono text-[var(--text-primary)]">
                        {database} ({schema || 'public'})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Username</dt>
                      <dd className="mt-0.5 font-mono text-[var(--text-primary)]">{username}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Credential Handling</dt>
                      <dd className="mt-0.5 text-[var(--text-secondary)]">
                        Masked in memory (not persisted)
                      </dd>
                    </div>
                  </>
                )}

                {selectedType === 'REST API' && (
                  <>
                    <div>
                      <dt className="text-[var(--text-muted)]">Endpoint</dt>
                      <dd className="mt-0.5 font-mono text-[var(--text-primary)] break-all">
                        {httpMethod} {baseUrl}
                        {endpoint}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Authentication</dt>
                      <dd className="mt-0.5 text-[var(--text-primary)]">{authType}</dd>
                    </div>
                  </>
                )}

                {(selectedType === 'CSV' || selectedType === 'Excel') && uploadedFile && (
                  <>
                    <div>
                      <dt className="text-[var(--text-muted)]">Selected File</dt>
                      <dd className="mt-0.5 font-mono text-[var(--text-primary)]">
                        {uploadedFile.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">File Size</dt>
                      <dd className="mt-0.5 font-mono tabular-nums text-[var(--text-primary)]">
                        {(uploadedFile.sizeBytes / 1024).toFixed(1)} KB
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          </div>
        )}

        <DialogFooter className="mt-2 flex items-center justify-between gap-2 sm:justify-between">
          <div>
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={isTesting || isSubmitting}
              >
                Back
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleClose(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            {step < 4 ? (
              <Button type="button" onClick={handleNext} disabled={isTesting}>
                {step === 3 ? 'Continue to Review' : 'Next'}
              </Button>
            ) : (
              <Button type="button" onClick={handleRegister} disabled={isSubmitting}>
                {isSubmitting ? 'Registering...' : 'Register Data Source'}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
