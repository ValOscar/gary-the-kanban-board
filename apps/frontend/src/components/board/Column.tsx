import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Column as ColumnType } from '@kanban/types';
import { cn } from '@/lib/utils';
import { useBoardStore } from '@/stores/boardStore';
import { Card } from './Card';
import { CardComposer } from './CardComposer';

interface ColumnProps {
  column: ColumnType;
}

const statusColors: Record<string, string> = {
  TODO: 'border-t-blue-500',
  IN_PROGRESS: 'border-t-yellow-500',
  DONE: 'border-t-green-500',
};

export function Column({ column }: ColumnProps) {
  const { cards, cardsByColumn } = useBoardStore();
  const cardIds = cardsByColumn.get(column.id) || [];
  const columnCards = cardIds.map((id) => cards.get(id)).filter(Boolean);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: 'column',
      column,
    },
  });

  return (
    <div
      className={cn(
        'flex h-full w-80 flex-shrink-0 flex-col rounded-lg border border-t-4 bg-muted/50',
        statusColors[column.status] || 'border-t-gray-500',
        isOver && 'ring-2 ring-ring'
      )}
    >
      <div className="flex items-center justify-between p-3 pb-2">
        <h3 className="font-semibold text-sm">{column.name}</h3>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          {columnCards.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto p-2 space-y-2"
      >
        <SortableContext
          items={cardIds}
          strategy={verticalListSortingStrategy}
        >
          {columnCards.length === 0 ? (
            <div className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 text-sm text-muted-foreground">
              No cards
            </div>
          ) : (
            columnCards.map(
              (card) => card && <Card key={card.id} card={card} />
            )
          )}
        </SortableContext>
      </div>

      <div className="p-2 pt-0">
        <CardComposer columnId={column.id} />
      </div>
    </div>
  );
}
