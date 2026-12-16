import { Check, ChevronDown, Filter } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/src/components/ui/dropdown-menu';
import type { FilterOption } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  className?: string;
}

export function FilterDropdown({
  label,
  options,
  selectedValue,
  onSelect,
  className,
}: FilterDropdownProps) {
  const activeOption = options.find((opt) => opt.value === selectedValue);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn('gap-2 font-normal', className)}
        >
          <Filter className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <span className="text-[var(--text-secondary)]">{label}:</span>
          <span className="font-medium text-[var(--text-primary)]">
            {activeOption?.label ?? 'All'}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[13rem]">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map((option) => {
          const isSelected = option.value === selectedValue;
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => onSelect(option.value)}
              className="flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <Check
                  className={cn(
                    'h-3.5 w-3.5 text-[var(--accent-primary)]',
                    isSelected ? 'opacity-100' : 'opacity-0'
                  )}
                />
                <span>{option.label}</span>
              </span>
              {typeof option.count === 'number' && (
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {option.count}
                </span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
