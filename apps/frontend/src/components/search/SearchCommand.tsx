import { useEffect, useState, useCallback } from 'react';
import { Command } from 'cmdk';
import { Search, FileText } from 'lucide-react';
import type { CardWithColumn } from '@kanban/types';
import { useUiStore } from '@/stores/uiStore';
import { useBoardStore } from '@/stores/boardStore';
import { useDebounce } from '@/hooks/useDebounce';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Highlight } from './Highlight';

export function SearchCommand() {
  const { isSearchOpen, closeSearch } = useUiStore();
  const { setFocusedCard } = useBoardStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CardWithColumn[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.search(searchQuery);
      setResults(response.cards);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    performSearch(debouncedQuery);
  }, [debouncedQuery, performSearch]);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      setResults([]);
    }
  }, [isSearchOpen]);

  const handleSelect = (cardId: string) => {
    setFocusedCard(cardId);
    closeSearch();
  };

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-black/50"
        onClick={closeSearch}
      />
      <div className="fixed left-1/2 top-[20%] w-full max-w-lg -translate-x-1/2">
        <Command
          className="rounded-lg border bg-background shadow-2xl"
          shouldFilter={false}
        >
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search cards..."
              className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              autoFocus
            />
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2">
            {isLoading && (
              <Command.Loading className="py-6 text-center text-sm text-muted-foreground">
                Searching...
              </Command.Loading>
            )}
            {!isLoading && query && results.length === 0 && (
              <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
                No cards found.
              </Command.Empty>
            )}
            {!query && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Start typing to search cards...
              </div>
            )}
            {results.map((card) => (
              <Command.Item
                key={card.id}
                value={card.id}
                onSelect={() => handleSelect(card.id)}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-md p-3',
                  'hover:bg-accent hover:text-accent-foreground',
                  'aria-selected:bg-accent aria-selected:text-accent-foreground'
                )}
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    <Highlight text={card.title} query={query} />
                  </p>
                  {card.description && (
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      <Highlight text={card.description} query={query} />
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    in {card.column.name}
                  </p>
                </div>
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
