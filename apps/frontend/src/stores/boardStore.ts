import { create } from 'zustand';
import { temporal } from 'zundo';
import type { Board, Card, Column } from '@kanban/types';
import { api } from '@/lib/api';

interface BoardState {
  board: Board | null;
  cards: Map<string, Card>;
  cardsByColumn: Map<string, string[]>;
  columns: Map<string, Column>;
  focusedCardId: string | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

interface BoardActions {
  loadBoard: () => Promise<void>;
  createCard: (columnId: string, title: string, description?: string) => Promise<void>;
  updateCard: (id: string, title?: string, description?: string | null) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  moveCard: (id: string, toColumnId: string, position: number) => Promise<void>;
  setFocusedCard: (id: string | null) => void;

  // WebSocket handlers
  handleWsCardCreated: (card: Card) => void;
  handleWsCardUpdated: (card: Card) => void;
  handleWsCardDeleted: (cardId: string, columnId: string) => void;
  handleWsCardMoved: (card: Card, fromColumnId: string, toColumnId: string) => void;
}

type BoardStore = BoardState & BoardActions;

const initialState: BoardState = {
  board: null,
  cards: new Map(),
  cardsByColumn: new Map(),
  columns: new Map(),
  focusedCardId: null,
  isLoading: false,
  isSaving: false,
  error: null,
};

export const useBoardStore = create<BoardStore>()(
  temporal(
    (set, get) => ({
      ...initialState,

      loadBoard: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.getBoard();
          const board = response.board;

          const cards = new Map<string, Card>();
          const cardsByColumn = new Map<string, string[]>();
          const columns = new Map<string, Column>();

          board.columns.forEach((column) => {
            columns.set(column.id, column);
            const columnCards = column.cards.sort((a, b) => a.position - b.position);
            cardsByColumn.set(column.id, columnCards.map((c) => c.id));
            columnCards.forEach((card) => cards.set(card.id, card));
          });

          set({ board, cards, cardsByColumn, columns, isLoading: false });
        } catch (error) {
          set({ error: 'Failed to load board', isLoading: false });
        }
      },

      createCard: async (columnId, title, description) => {
        set({ isSaving: true });
        try {
          await api.createCard({ columnId, title, description });
          // Card will be added via WebSocket event
          set({ isSaving: false });
        } catch (error) {
          set({ error: 'Failed to create card', isSaving: false });
        }
      },

      updateCard: async (id, title, description) => {
        set({ isSaving: true });
        try {
          await api.updateCard(id, { title, description });
          // Card will be updated via WebSocket event
          set({ isSaving: false });
        } catch (error) {
          set({ error: 'Failed to update card', isSaving: false });
        }
      },

      deleteCard: async (id) => {
        set({ isSaving: true });
        try {
          await api.deleteCard(id);
          // Card will be removed via WebSocket event
          set({ isSaving: false });
        } catch (error) {
          set({ error: 'Failed to delete card', isSaving: false });
        }
      },

      moveCard: async (id, toColumnId, position) => {
        const { cards, cardsByColumn } = get();
        const card = cards.get(id);
        if (!card) return;

        const fromColumnId = card.columnId;

        // Optimistic update
        const newCards = new Map(cards);
        const newCardsByColumn = new Map(cardsByColumn);

        // Remove from old column
        const fromColumnCards = [...(newCardsByColumn.get(fromColumnId) || [])];
        const fromIndex = fromColumnCards.indexOf(id);
        if (fromIndex > -1) {
          fromColumnCards.splice(fromIndex, 1);
        }
        newCardsByColumn.set(fromColumnId, fromColumnCards);

        // Add to new column
        const toColumnCards = [...(newCardsByColumn.get(toColumnId) || [])];
        toColumnCards.splice(position, 0, id);
        newCardsByColumn.set(toColumnId, toColumnCards);

        // Update card
        newCards.set(id, { ...card, columnId: toColumnId, position });

        set({ cards: newCards, cardsByColumn: newCardsByColumn, isSaving: true });

        try {
          await api.moveCard(id, { columnId: toColumnId, position });
          set({ isSaving: false });
        } catch (error) {
          // Rollback on error
          set({ cards, cardsByColumn, error: 'Failed to move card', isSaving: false });
        }
      },

      setFocusedCard: (id) => {
        set({ focusedCardId: id });
      },

      // WebSocket handlers
      handleWsCardCreated: (card) => {
        const { cards, cardsByColumn } = get();
        const newCards = new Map(cards);
        const newCardsByColumn = new Map(cardsByColumn);

        newCards.set(card.id, card);

        const columnCards = [...(newCardsByColumn.get(card.columnId) || [])];
        if (!columnCards.includes(card.id)) {
          columnCards.push(card.id);
          columnCards.sort((a, b) => {
            const cardA = newCards.get(a);
            const cardB = newCards.get(b);
            return (cardA?.position || 0) - (cardB?.position || 0);
          });
        }
        newCardsByColumn.set(card.columnId, columnCards);

        set({ cards: newCards, cardsByColumn: newCardsByColumn });
      },

      handleWsCardUpdated: (card) => {
        const { cards } = get();
        const newCards = new Map(cards);
        newCards.set(card.id, card);
        set({ cards: newCards });
      },

      handleWsCardDeleted: (cardId, columnId) => {
        const { cards, cardsByColumn, focusedCardId } = get();
        const newCards = new Map(cards);
        const newCardsByColumn = new Map(cardsByColumn);

        newCards.delete(cardId);

        const columnCards = [...(newCardsByColumn.get(columnId) || [])];
        const index = columnCards.indexOf(cardId);
        if (index > -1) {
          columnCards.splice(index, 1);
        }
        newCardsByColumn.set(columnId, columnCards);

        set({
          cards: newCards,
          cardsByColumn: newCardsByColumn,
          focusedCardId: focusedCardId === cardId ? null : focusedCardId,
        });
      },

      handleWsCardMoved: (card, fromColumnId, toColumnId) => {
        const { cards, cardsByColumn } = get();
        const newCards = new Map(cards);
        const newCardsByColumn = new Map(cardsByColumn);

        // Update card
        newCards.set(card.id, card);

        // Remove from old column
        const fromColumnCards = [...(newCardsByColumn.get(fromColumnId) || [])];
        const fromIndex = fromColumnCards.indexOf(card.id);
        if (fromIndex > -1) {
          fromColumnCards.splice(fromIndex, 1);
        }
        newCardsByColumn.set(fromColumnId, fromColumnCards);

        // Add to new column at correct position
        const toColumnCards = [...(newCardsByColumn.get(toColumnId) || [])];
        if (!toColumnCards.includes(card.id)) {
          toColumnCards.push(card.id);
        }
        // Re-sort by position
        toColumnCards.sort((a, b) => {
          const cardA = newCards.get(a);
          const cardB = newCards.get(b);
          return (cardA?.position || 0) - (cardB?.position || 0);
        });
        newCardsByColumn.set(toColumnId, toColumnCards);

        set({ cards: newCards, cardsByColumn: newCardsByColumn });
      },
    }),
    {
      limit: 5,
      partialize: (state) => ({
        cards: state.cards,
        cardsByColumn: state.cardsByColumn,
      }),
    }
  )
);

// Helper to access temporal store for undo/redo
export const useTemporalStore = () => useBoardStore.temporal;
