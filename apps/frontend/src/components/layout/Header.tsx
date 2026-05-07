import { Search, Download, Keyboard } from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';
import { useBoardStore } from '@/stores/boardStore';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { SavingIndicator } from './SavingIndicator';

export function Header() {
  const { openSearch } = useUiStore();
  const { board } = useBoardStore();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">{board?.name || 'Kanban Board'}</h1>
          <SavingIndicator />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={openSearch}
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => api.exportBoard()}
            title="Export board as JSON"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>

          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            title="Keyboard shortcuts: N=New card, ⌘K=Search, ⌘Z=Undo, ←→=Move card"
          >
            <Keyboard className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
