import { Users, LayoutGrid } from 'lucide-react';
import { useBoardStore } from '@/stores/boardStore';
import { useUiStore } from '@/stores/uiStore';

export function InsightsPanel() {
  const { columns, cardsByColumn } = useBoardStore();
  const { activeUsers } = useUiStore();

  const columnStats = Array.from(columns.values())
    .sort((a, b) => a.position - b.position)
    .map((column) => ({
      name: column.name,
      count: cardsByColumn.get(column.id)?.length || 0,
    }));

  const totalCards = columnStats.reduce((sum, col) => sum + col.count, 0);

  return (
    <div className="border-l bg-muted/30 p-4 w-64 shrink-0">
      <h2 className="font-semibold text-sm mb-4">Insights</h2>

      <div className="space-y-4">
        <div className="rounded-lg border bg-card p-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Users className="h-4 w-4" />
            <span>Active Users</span>
          </div>
          <p className="text-2xl font-bold">{activeUsers}</p>
        </div>

        <div className="rounded-lg border bg-card p-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <LayoutGrid className="h-4 w-4" />
            <span>Cards by Column</span>
          </div>
          <div className="space-y-2">
            {columnStats.map((col) => (
              <div key={col.name} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{col.name}</span>
                <span className="font-medium">{col.count}</span>
              </div>
            ))}
            <div className="border-t pt-2 flex justify-between text-sm">
              <span className="font-medium">Total</span>
              <span className="font-bold">{totalCards}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
