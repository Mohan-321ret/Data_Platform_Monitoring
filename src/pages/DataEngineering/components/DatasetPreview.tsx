import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState, SearchInput } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type { MedallionDataset } from '@/src/types';

interface DatasetPreviewProps {
  dataset: MedallionDataset;
}

const PREVIEW_PAGE_SIZE = 5;

export function DatasetPreview({ dataset }: DatasetPreviewProps) {
  const [recordSearch, setRecordSearch] = useState('');
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    const q = recordSearch.trim().toLowerCase();
    if (!q) return dataset.sampleRows;
    return dataset.sampleRows.filter((row) =>
      Object.values(row).some((val) => String(val).toLowerCase().includes(q))
    );
  }, [dataset.sampleRows, recordSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PREVIEW_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PREVIEW_PAGE_SIZE;
    return filteredRows.slice(start, start + PREVIEW_PAGE_SIZE);
  }, [filteredRows, safePage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[var(--text-secondary)]">
          Showing{' '}
          <strong className="font-mono font-semibold text-[var(--text-primary)]">
            {filteredRows.length}
          </strong>{' '}
          mock sample records ({dataset.columns.length} columns)
        </div>
        <SearchInput
          value={recordSearch}
          onChange={(val) => {
            setRecordSearch(val);
            setPage(1);
          }}
          placeholder="Search within sample records..."
          ariaLabel="Search within dataset preview records"
          className="w-full sm:w-64"
        />
      </div>

      {/* Column Quick Summary */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2 text-[11px] text-[var(--text-secondary)]">
        <span className="font-medium text-[var(--text-primary)]">Columns:</span>
        {dataset.columns.map((col, idx) => (
          <span key={col.name} className="font-mono">
            {col.name}{' '}
            <span className="text-[var(--text-muted)]">({col.dataType})</span>
            {idx < dataset.columns.length - 1 && (
              <span className="ml-3 text-[var(--border-strong)]" aria-hidden="true">
                ·
              </span>
            )}
          </span>
        ))}
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-md border border-[var(--border-subtle)]">
          <EmptyState
            title="No matching sample records"
            description="Clear your record search filter to preview available mock rows."
          />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-[var(--border-subtle)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                {dataset.columns.map((col) => (
                  <th
                    key={col.name}
                    className="px-3 py-2 font-mono font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {paginatedRows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-[var(--bg-hover)]/50">
                  {dataset.columns.map((col) => (
                    <td
                      key={col.name}
                      className="px-3 py-2 font-mono text-[var(--text-primary)] whitespace-nowrap"
                    >
                      {String(row[col.name] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredRows.length > PREVIEW_PAGE_SIZE && (
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span className="font-mono tabular-nums">
            Page {safePage} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Prev</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
