'use client';

import React, { useMemo, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formControlErrorClass } from '@/features/listings/form/field-error-styles';
import { filterAndRankOptionsByQuery } from '@/features/investments/lib/seeking-smart-intelligence';
import { cn } from '@/lib/utils';

export interface SingleComboboxFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  formatLabel?: (opt: string) => string;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  themeColor?: string;
}

function getThemeSelectionClasses(themeColor?: string): { selected: string; check: string } {
  switch (themeColor) {
    case 'sky':
    case 'cyan':
      return {
        selected: 'bg-sky-50/90 text-sky-950 dark:bg-sky-950/50 dark:text-sky-200 font-medium',
        check: 'text-sky-600 dark:text-sky-400',
      };
    case 'emerald':
    case 'teal':
    case 'green':
      return {
        selected: 'bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-200 font-medium',
        check: 'text-emerald-600 dark:text-emerald-400',
      };
    case 'amber':
    case 'orange':
      return {
        selected: 'bg-amber-50/90 text-amber-950 dark:bg-amber-950/50 dark:text-amber-200 font-medium',
        check: 'text-amber-600 dark:text-amber-400',
      };
    case 'rose':
    case 'pink':
      return {
        selected: 'bg-rose-50/90 text-rose-950 dark:bg-rose-950/50 dark:text-rose-200 font-medium',
        check: 'text-rose-600 dark:text-rose-400',
      };
    case 'purple':
    case 'violet':
    case 'indigo':
      return {
        selected: 'bg-indigo-50/90 text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-200 font-medium',
        check: 'text-indigo-600 dark:text-indigo-400',
      };
    default:
      return {
        selected: 'bg-blue-50/90 text-blue-950 dark:bg-blue-950/50 dark:text-blue-200 font-medium',
        check: 'text-blue-600 dark:text-blue-400',
      };
  }
}

export function SingleComboboxField({
  id,
  value,
  onChange,
  options = [],
  formatLabel,
  disabled = false,
  error,
  placeholder = 'Seçim yapın',
  searchPlaceholder = 'Yazarak arayın…',
  emptyText = 'Eşleşen seçenek bulunamadı.',
  themeColor = 'blue',
}: SingleComboboxFieldProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filteredOptions = useMemo(
    () => filterAndRankOptionsByQuery(options, query, formatLabel),
    [options, query, formatLabel],
  );

  const displayValue = value ? (formatLabel ? formatLabel(value) : value) : '';

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) setQuery('');
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    // Allow typing a character directly while trigger button is focused
    if (
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key !== ' '
    ) {
      e.preventDefault();
      setQuery(e.key);
      setOpen(true);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            'flex h-11 min-h-[44px] w-full min-w-0 items-center justify-between rounded-xl border border-input bg-card px-3.5 py-2 text-sm font-normal text-left ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all',
            displayValue ? 'text-foreground' : 'text-muted-foreground',
            formControlErrorClass(error),
          )}
        >
          <span className="truncate flex-1 text-sm">{displayValue || placeholder}</span>
          <ChevronDown className="ml-2 h-4 w-4 opacity-50 shrink-0 transition-transform duration-200" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] min-w-[260px] max-w-[500px] p-0 rounded-xl shadow-lg border border-border/80 bg-popover text-popover-foreground backdrop-blur-md dark:border-border dark:bg-card"
        align="start"
      >
        <Command themeColor={themeColor} shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder={searchPlaceholder}
            className="text-sm font-normal"
          />
          <CommandList className="max-h-[280px] overflow-y-auto p-1.5 scrollbar-thin">
            {filteredOptions.length === 0 ? (
              <CommandEmpty className="py-5 text-center text-sm text-muted-foreground">
                {emptyText}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredOptions.map((opt) => {
                  const isSelected = value === opt;
                  const label = formatLabel ? formatLabel(opt) : opt;
                  const themeCls = getThemeSelectionClasses(themeColor);
                  return (
                    <CommandItem
                      key={opt}
                      value={opt}
                      onSelect={() => {
                        onChange(opt);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={cn(
                        'relative flex w-full cursor-pointer select-none items-center justify-between rounded-lg py-2.5 px-3 text-sm font-normal outline-none transition-colors leading-snug gap-2 my-0.5',
                        isSelected
                          ? themeCls.selected
                          : 'hover:bg-slate-100/80 dark:hover:bg-muted/60 text-slate-800 dark:text-slate-200 font-normal',
                      )}
                    >
                      <span className="truncate flex-1">{label}</span>
                      {isSelected ? (
                        <Check className={cn('h-4 w-4 shrink-0', themeCls.check)} />
                      ) : null}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
