import { useState } from 'react';
import { useUiStore } from '@/stores/uiStore';
import { useBoardStore } from '@/stores/boardStore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function NewCardModal() {
  const { isNewCardModalOpen, newCardColumnId, closeNewCardModal } = useUiStore();
  const { columns, createCard, isSaving } = useBoardStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColumnId, setSelectedColumnId] = useState<string>('');

  const sortedColumns = Array.from(columns.values()).sort(
    (a, b) => a.position - b.position
  );

  // Set default column when modal opens
  const effectiveColumnId = newCardColumnId || selectedColumnId || sortedColumns[0]?.id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !effectiveColumnId) return;

    await createCard(
      effectiveColumnId,
      title.trim(),
      description.trim() || undefined
    );

    setTitle('');
    setDescription('');
    setSelectedColumnId('');
    closeNewCardModal();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setTitle('');
      setDescription('');
      setSelectedColumnId('');
      closeNewCardModal();
    }
  };

  return (
    <Dialog open={isNewCardModalOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Card</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter card title..."
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description (optional)
            </label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter card description..."
              rows={3}
            />
          </div>

          {!newCardColumnId && (
            <div className="space-y-2">
              <label htmlFor="column" className="text-sm font-medium">
                Column
              </label>
              <select
                id="column"
                value={effectiveColumnId}
                onChange={(e) => setSelectedColumnId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {sortedColumns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeNewCardModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim() || isSaving}>
              {isSaving ? 'Creating...' : 'Create Card'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
