import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/utils/cn';

export interface UploadedFileMeta {
  name: string;
  sizeBytes: number;
  detectedType: 'CSV' | 'Excel';
}

interface FileUploadZoneProps {
  acceptedMode?: 'csv' | 'excel' | 'all';
  selectedFile: UploadedFileMeta | null;
  onFileSelected: (file: UploadedFileMeta | null) => void;
  compact?: boolean;
}

const VALID_EXTENSIONS: Record<'csv' | 'excel' | 'all', string[]> = {
  csv: ['.csv'],
  excel: ['.xls', '.xlsx'],
  all: ['.csv', '.xls', '.xlsx'],
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileUploadZone({
  acceptedMode = 'all',
  selectedFile,
  onFileSelected,
  compact = false,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const allowedExts = VALID_EXTENSIONS[acceptedMode];

  const processFile = (file: File) => {
    setErrorMessage(null);
    const lowerName = file.name.toLowerCase();
    const matchedExt = allowedExts.find((ext) => lowerName.endsWith(ext));

    if (!matchedExt) {
      setErrorMessage(
        `Unsupported file type for "${file.name}". Expected ${allowedExts.join(', ')}.`
      );
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setErrorMessage('File exceeds the 50 MB simulated browser upload limit.');
      return;
    }

    const detectedType: 'CSV' | 'Excel' = matchedExt === '.csv' ? 'CSV' : 'Excel';

    setUploading(true);
    setProgress(15);

    let current = 15;
    const timer = window.setInterval(() => {
      current += 25;
      if (current >= 100) {
        window.clearInterval(timer);
        setProgress(100);
        setUploading(false);
        onFileSelected({
          name: file.name,
          sizeBytes: file.size,
          detectedType,
        });
      } else {
        setProgress(current);
      }
    }, 110);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
    event.target.value = '';
  };

  const handleRemove = () => {
    setProgress(0);
    setErrorMessage(null);
    onFileSelected(null);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={allowedExts.join(',')}
        onChange={handleInputChange}
        className="hidden"
        aria-label="Upload CSV or Excel file"
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex flex-col items-center justify-center rounded-lg border border-dashed text-center transition-colors',
            compact ? 'px-4 py-6' : 'px-6 py-10',
            isDragging
              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]/40 hover:border-[var(--accent-primary)]/60'
          )}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Drag and drop your {allowedExts.join(' / ')} file here
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Local client-side validation &amp; ingestion simulation (max 50 MB)
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="mt-4"
          >
            Browse Files
          </Button>

          {uploading && (
            <div className="mt-4 w-full max-w-xs space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>Validating local file structure...</span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--status-success-soft)] text-[var(--status-success)]">
              <FileSpreadsheet className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {selectedFile.name}
                </span>
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[var(--status-success)]"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                <span>{selectedFile.detectedType}</span>
                <span aria-hidden="true">·</span>
                <span>{formatFileSize(selectedFile.sizeBytes)}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--status-success)]">Ready to register</span>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleRemove}
            aria-label="Remove selected file"
            title="Remove file"
          >
            <Trash2 className="h-4 w-4 text-[var(--status-error)]" aria-hidden="true" />
          </Button>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2 rounded-md border border-[var(--status-error)]/30 bg-[var(--status-error-soft)] px-3 py-2 text-xs text-[var(--status-error)]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
