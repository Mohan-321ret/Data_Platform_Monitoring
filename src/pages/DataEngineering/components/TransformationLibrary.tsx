import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CopyMinus,
  Filter,
  FilterX,
  GitMerge,
  Plus,
  PlusSquare,
  Sigma,
  Sliders,
  Sparkles,
  Type,
} from 'lucide-react';
import { EmptyState, FilterDropdown, SearchInput } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { TRANSFORMATION_LIBRARY } from '@/src/mock-data/dataEngineering';
import type { FilterOption, TransformationTemplate } from '@/src/types';

interface TransformationLibraryProps {
  onAddToWorkflow: (template: TransformationTemplate) => void;
}

const TX_ICONS: Record<TransformationTemplate['iconKey'], typeof FilterX> = {
  'filter-x': FilterX,
  'copy-minus': CopyMinus,
  type: Type,
  'arrow-left-right': ArrowLeftRight,
  sparkles: Sparkles,
  funnel: Filter,
  'git-merge': GitMerge,
  sigma: Sigma,
  'plus-square': PlusSquare,
  sliders: Sliders,
};

export function TransformationLibrary({ onAddToWorkflow }: TransformationLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categoryOptions = useMemo<FilterOption[]>(() => {
    const categories: TransformationTemplate['category'][] = [
      'Cleaning',
      'Schema',
      'Standardization',
      'Enrichment',
      'Aggregation',
    ];
    return [
      { value: 'all', label: 'All Categories', count: TRANSFORMATION_LIBRARY.length },
      ...categories.map((cat) => ({
        value: cat,
        label: cat,
        count: TRANSFORMATION_LIBRARY.filter((t) => t.category === cat).length,
      })),
    ];
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRANSFORMATION_LIBRARY.filter((item) => {
      const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, categoryFilter]);

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Transformation Library</CardTitle>
            <CardDescription>
              Browse reusable cleaning, schema, and aggregation operators to append into the Visual Pipeline Builder
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search transformations..."
              ariaLabel="Search transformation library"
              className="w-full sm:w-56"
            />
            <FilterDropdown
              label="Category"
              options={categoryOptions}
              selectedValue={categoryFilter}
              onSelect={setCategoryFilter}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {filteredTemplates.length === 0 ? (
          <EmptyState
            title="No transformations matched"
            description="Adjust your search query or category filter."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredTemplates.map((template) => {
              const Icon = TX_ICONS[template.iconKey];
              return (
                <div
                  key={template.id}
                  className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-4 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[var(--text-primary)]">
                            {template.name}
                          </div>
                          <div className="text-[11px] font-medium text-[var(--text-muted)]">
                            {template.category}
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {template.description}
                    </p>

                    <div className="rounded bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)] border border-[var(--border-subtle)] truncate">
                      {template.defaultConfig}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end border-t border-[var(--border-subtle)] pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onAddToWorkflow(template)}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Workflow</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
