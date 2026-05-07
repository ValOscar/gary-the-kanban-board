import { useCallback, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Card as CardType } from '@kanban/types';
import { useBoardStore } from '@/stores/boardStore';
import { Column } from './Column';
import { Card } from './Card';

export function Board() {
  const { columns, cards, cardsByColumn, moveCard, isLoading, error } =
    useBoardStore();
  const [activeCard, setActiveCard] = useState<CardType | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedColumns = Array.from(columns.values()).sort(
    (a, b) => a.position - b.position
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const card = cards.get(active.id as string);
      if (card) {
        setActiveCard(card);
      }
    },
    [cards]
  );

  const handleDragOver = useCallback(
    (_event: DragOverEvent) => {
      // Optional: implement preview updates here
    },
    []
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveCard(null);

      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      const activeCard = cards.get(activeId);
      if (!activeCard) return;

      // Determine target column
      let targetColumnId: string;
      let targetPosition: number;

      const overData = over.data.current;

      if (overData?.type === 'column') {
        // Dropped on a column directly
        targetColumnId = overId;
        const targetCards = cardsByColumn.get(targetColumnId) || [];
        targetPosition = targetCards.length;
      } else if (overData?.type === 'card') {
        // Dropped on another card
        const overCard = cards.get(overId);
        if (!overCard) return;

        targetColumnId = overCard.columnId;
        const targetCards = cardsByColumn.get(targetColumnId) || [];
        targetPosition = targetCards.indexOf(overId);

        // If dropping after, increment position
        if (activeCard.columnId === targetColumnId) {
          const activeIndex = targetCards.indexOf(activeId);
          if (activeIndex < targetPosition) {
            // Moving down in same column, position is correct
          }
        }
      } else {
        return;
      }

      // Only move if something actually changed
      if (
        activeCard.columnId === targetColumnId &&
        cardsByColumn.get(targetColumnId)?.indexOf(activeId) === targetPosition
      ) {
        return;
      }

      moveCard(activeId, targetColumnId, targetPosition);
    },
    [cards, cardsByColumn, moveCard]
  );

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-muted-foreground">Loading board...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-destructive">{error}</div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-4 overflow-x-auto p-4">
        {sortedColumns.map((column) => (
          <Column key={column.id} column={column} />
        ))}
      </div>

      <DragOverlay>
        {activeCard && (
          <div className="rotate-3 opacity-90">
            <Card card={activeCard} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
