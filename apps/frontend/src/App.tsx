import { useEffect } from 'react';
import { useBoardStore } from '@/stores/boardStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { Header } from '@/components/layout/Header';
import { InsightsPanel } from '@/components/layout/InsightsPanel';
import { NewCardModal } from '@/components/layout/NewCardModal';
import { Board } from '@/components/board/Board';
import { SearchCommand } from '@/components/search/SearchCommand';

function App() {
  const { loadBoard } = useBoardStore();

  // Initialize WebSocket connection
  useWebSocket();

  // Initialize keyboard shortcuts
  useKeyboardShortcuts();

  // Load board on mount
  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  return (
    <div className="flex h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-hidden">
          <Board />
        </main>
        <InsightsPanel />
      </div>
      <SearchCommand />
      <NewCardModal />
    </div>
  );
}

export default App;
