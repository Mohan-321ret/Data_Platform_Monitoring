import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  History,
  Layers,
  Plus,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ConfirmationDialog,
  LoadingState,
  PageHeader,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { dataSourceService } from '@/src/services/dataSourceService';
import type {
  ConnectionHistoryEntry,
  DataSource,
  DatasetRecord,
  SourceActivityItem,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { AddDataSourceModal } from './components/AddDataSourceModal';
import { ConnectionHistoryPanel } from './components/ConnectionHistoryPanel';
import { DataSourceCatalog } from './components/DataSourceCatalog';
import { DataSourceKpis } from './components/DataSourceKpis';
import { DatasetExplorer } from './components/DatasetExplorer';
import { EditDataSourceModal } from './components/EditDataSourceModal';
import { FileUploadZone, type UploadedFileMeta } from './components/FileUploadZone';
import { SourceDetailsView } from './components/SourceDetailsView';

type ActiveTab = 'catalog' | 'upload' | 'datasets' | 'history';

export function DataSourcesPage() {
  useDocumentTitle('Data Source Management');

  const [loading, setLoading] = useState(true);
  const [sources, setSources] = useState<DataSource[]>([]);
  const [datasets, setDatasets] = useState<DatasetRecord[]>([]);
  const [history, setHistory] = useState<ConnectionHistoryEntry[]>([]);
  const [activities, setActivities] = useState<SourceActivityItem[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [focusedDatasetId, setFocusedDatasetId] = useState<string | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<DataSource | null>(null);
  const [deletingSource, setDeletingSource] = useState<DataSource | null>(null);

  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Dedicated File Upload tab state
  const [quickFile, setQuickFile] = useState<UploadedFileMeta | null>(null);
  const [quickSourceName, setQuickSourceName] = useState('');
  const [quickRegistering, setQuickRegistering] = useState(false);

  const refreshAll = useCallback(async () => {
    const [srcList, dsList, histList, actList] = await Promise.all([
      dataSourceService.getDataSources(),
      dataSourceService.getDatasets(),
      dataSourceService.getConnectionHistory(),
      dataSourceService.getSourceActivities(),
    ]);
    setSources(srcList);
    setDatasets(dsList);
    setHistory(histList);
    setActivities(actList);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const showNotice = (msg: string) => {
    setBannerMessage(msg);
  };

  const handleSourceRegistered = async (created: DataSource) => {
    await refreshAll();
    showNotice(`Data source "${created.name}" (${created.type}) registered successfully.`);
  };

  const handleSourceUpdated = async (updated: DataSource) => {
    await refreshAll();
    showNotice(`Configuration updated for "${updated.name}".`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingSource) return;
    const removedName = deletingSource.name;
    const removedId = deletingSource.id;
    await dataSourceService.deleteDataSource(removedId);
    if (selectedSourceId === removedId) {
      setSelectedSourceId(null);
    }
    setDeletingSource(null);
    await refreshAll();
    showNotice(`Data source "${removedName}" removed from catalog.`);
  };

  const handleQuickFileRegister = async () => {
    if (!quickFile) return;
    setQuickRegistering(true);
    try {
      const sourceName =
        quickSourceName.trim() || quickFile.name.replace(/\.[^.]+$/, '');
      const result = await dataSourceService.addDataSource({
        name: sourceName,
        type: quickFile.detectedType,
        fileName: quickFile.name,
        fileSizeBytes: quickFile.sizeBytes,
      });
      setQuickFile(null);
      setQuickSourceName('');
      await refreshAll();
      setActiveTab('catalog');
      showNotice(
        `File "${quickFile.name}" imported and registered as "${result.source.name}".`
      );
    } finally {
      setQuickRegistering(false);
    }
  };

  const selectedSource = selectedSourceId
    ? sources.find((s) => s.id === selectedSourceId) ?? null
    : null;

  if (loading) {
    return <LoadingState variant="page" />;
  }

  return (
    <div className="space-y-6 pb-8">
      {bannerMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[var(--status-success)]"
              aria-hidden="true"
            />
            <span>{bannerMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {selectedSource ? (
        <SourceDetailsView
          source={selectedSource}
          datasets={datasets}
          history={history}
          activities={activities}
          onBack={() => setSelectedSourceId(null)}
          onEdit={(src) => setEditingSource(src)}
          onInspectDataset={(ds) => {
            setSelectedSourceId(null);
            setFocusedDatasetId(ds.id);
            setActiveTab('datasets');
          }}
          onRefreshData={() => void refreshAll()}
        />
      ) : (
        <>
          <PageHeader
            title="Data Source Management"
            description="Register, configure and monitor enterprise data sources connected to your data platform."
            icon={Database}
            actions={
              <Button onClick={() => setAddModalOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Data Source</span>
              </Button>
            }
          />

          <DataSourceKpis sources={sources} />

          {/* Module Tabs */}
          <div
            role="tablist"
            aria-label="Data Source Management sections"
            className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
          >
            {[
              { id: 'catalog' as const, label: 'Source Catalog', icon: Database },
              { id: 'upload' as const, label: 'File Upload', icon: UploadCloud },
              { id: 'datasets' as const, label: 'Dataset Explorer', icon: Layers },
              { id: 'history' as const, label: 'Connection History', icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                    isActive
                      ? 'bg-[var(--bg-active)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'catalog' && (
            <DataSourceCatalog
              sources={sources}
              onViewDetails={(src) => setSelectedSourceId(src.id)}
              onEditSource={(src) => setEditingSource(src)}
              onDeleteSource={(src) => setDeletingSource(src)}
            />
          )}

          {activeTab === 'upload' && (
            <Card>
              <CardHeader>
                <CardTitle>File Ingestion Upload</CardTitle>
                <CardDescription>
                  Upload local CSV, XLS, or XLSX files to simulate client-side validation and register them as a tracked data source.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="max-w-md space-y-1.5">
                  <label
                    htmlFor="quick-upload-name"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Source Display Name (optional — defaults to file name)
                  </label>
                  <Input
                    id="quick-upload-name"
                    value={quickSourceName}
                    onChange={(e) => setQuickSourceName(e.target.value)}
                    placeholder="e.g. Regional Sales Ledger Q4"
                  />
                </div>

                <FileUploadZone
                  acceptedMode="all"
                  selectedFile={quickFile}
                  onFileSelected={(meta) => {
                    setQuickFile(meta);
                    if (meta && !quickSourceName.trim()) {
                      setQuickSourceName(meta.name.replace(/\.[^.]+$/, ''));
                    }
                  }}
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    disabled={!quickFile || quickRegistering}
                    onClick={handleQuickFileRegister}
                  >
                    {quickRegistering
                      ? 'Registering Imported Source...'
                      : 'Register File as Data Source'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'datasets' && (
            <DatasetExplorer
              datasets={datasets}
              sources={sources}
              initialSelectedDatasetId={focusedDatasetId}
            />
          )}

          {activeTab === 'history' && <ConnectionHistoryPanel history={history} />}
        </>
      )}

      {/* Multi-step Add Data Source Wizard */}
      <AddDataSourceModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        onSourceRegistered={handleSourceRegistered}
      />

      {/* Edit Data Source Modal */}
      <EditDataSourceModal
        source={editingSource}
        open={Boolean(editingSource)}
        onOpenChange={(open) => {
          if (!open) setEditingSource(null);
        }}
        onSourceUpdated={handleSourceUpdated}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={Boolean(deletingSource)}
        onOpenChange={(open) => {
          if (!open) setDeletingSource(null);
        }}
        title={`Delete "${deletingSource?.name ?? ''}"?`}
        description="Removing this data source from the catalog will also remove its associated sample datasets from this session. This simulated action cannot be undone."
        confirmLabel="Delete Source"
        variant="destructive"
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
