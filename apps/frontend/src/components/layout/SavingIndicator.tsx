import { Loader2, Check } from 'lucide-react';
import { useBoardStore } from '@/stores/boardStore';

export function SavingIndicator() {
  const { isSaving } = useBoardStore();

  if (isSaving) {
    return (
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span>Saving...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Check className="h-3.5 w-3.5 text-green-500" />
      <span>Saved</span>
    </div>
  );
}
