import { useEffect, useCallback } from 'react';
import { useBoardStore, useTemporalStore } from '@/stores/boardStore';
import { useUiStore } from '@/stores/uiStore';

export function useKeyboardShortcuts() {
  const { focusedCardId, cards, columns, cardsByColumn, moveCard, setFocusedCard } =
    useBoardStore();
  const { openSearch, openNewCardModal, isSearchOpen, isNewCardModalOpen } = useUiStore();
  const temporalStore = useTemporalStore();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isInputFocused =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // Don't handle shortcuts when modals are open or inputs are focused
      // (except for Escape and Ctrl+K)
      if (isSearchOpen || isNewCardModalOpen) {
        if (event.key === 'Escape') {
          useUiStore.getState().closeSearch();
          useUiStore.getState().closeNewCardModal();
        }
        return;
      }

      // Global shortcuts
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey;

      // Ctrl/Cmd + K - Open search
      if (cmdOrCtrl && event.key === 'k') {
        event.preventDefault();
        openSearch();
        return;
      }

      // Ctrl/Cmd + Z - Undo
      if (cmdOrCtrl && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        temporalStore.getState().undo();
        return;
      }

      // Ctrl/Cmd + Shift + Z - Redo
      if (cmdOrCtrl && event.key === 'z' && event.shiftKey) {
        event.preventDefault();
        temporalStore.getState().redo();
        return;
      }

      // Don't process the following shortcuts if an input is focused
      if (isInputFocused) return;

      // N - New card
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        openNewCardModal();
        return;
      }

      // Arrow keys - Move focused card
      if (focusedCardId && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        const card = cards.get(focusedCardId);
        if (!card) return;

        const column = columns.get(card.columnId);
        if (!column) return;

        const columnsList = Array.from(columns.values()).sort(
          (a, b) => a.position - b.position
        );
        const currentIndex = columnsList.findIndex((c) => c.id === card.columnId);

        let targetIndex: number;
        if (event.key === 'ArrowLeft') {
          targetIndex = Math.max(0, currentIndex - 1);
        } else {
          targetIndex = Math.min(columnsList.length - 1, currentIndex + 1);
        }

        if (targetIndex === currentIndex) return;

        const targetColumn = columnsList[targetIndex];
        const targetCards = cardsByColumn.get(targetColumn.id) || [];
        const currentCards = cardsByColumn.get(card.columnId) || [];
        const currentPositionInColumn = currentCards.indexOf(focusedCardId);

        // Place at same relative position or at end
        const newPosition = Math.min(currentPositionInColumn, targetCards.length);

        moveCard(focusedCardId, targetColumn.id, newPosition);
        return;
      }

      // Escape - Clear focus
      if (event.key === 'Escape') {
        setFocusedCard(null);
      }
    },
    [
      focusedCardId,
      cards,
      columns,
      cardsByColumn,
      moveCard,
      setFocusedCard,
      openSearch,
      openNewCardModal,
      isSearchOpen,
      isNewCardModalOpen,
      temporalStore,
    ]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
