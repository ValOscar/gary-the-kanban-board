import type { Board, Card, CardWithColumn } from './models.js';

// Request DTOs
export interface CreateCardDto {
  title: string;
  description?: string;
  columnId: string;
  position?: number;
}

export interface UpdateCardDto {
  title?: string;
  description?: string | null;
}

export interface MoveCardDto {
  columnId: string;
  position: number;
}

// Response DTOs
export interface BoardResponse {
  board: Board;
}

export interface CardResponse {
  card: Card;
}

export interface CardsResponse {
  cards: Card[];
}

export interface SearchResponse {
  cards: CardWithColumn[];
  query: string;
  total: number;
}

export interface ExportResponse {
  exportedAt: string;
  version: string;
  board: Board;
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
}
