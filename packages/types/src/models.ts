export interface Board {
  id: string;
  name: string;
  columns: Column[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Column {
  id: string;
  name: string;
  status: ColumnStatus;
  position: number;
  boardId: string;
  cards: Card[];
}

export type ColumnStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Card {
  id: string;
  title: string;
  description: string | null;
  position: number;
  columnId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CardWithColumn extends Card {
  column: Pick<Column, 'id' | 'name' | 'status'>;
}
