import type {
  BoardResponse,
  CardResponse,
  CreateCardDto,
  UpdateCardDto,
  MoveCardDto,
  SearchResponse,
} from '@kanban/types';
import { API_URL } from './utils';

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}/api${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

export const api = {
  getBoard: () => fetchApi<BoardResponse>('/board'),

  createCard: (data: CreateCardDto) =>
    fetchApi<CardResponse>('/cards', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateCard: (id: string, data: UpdateCardDto) =>
    fetchApi<CardResponse>(`/cards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteCard: (id: string) =>
    fetchApi<{ success: boolean }>(`/cards/${id}`, {
      method: 'DELETE',
    }),

  moveCard: (id: string, data: MoveCardDto) =>
    fetchApi<CardResponse>(`/cards/${id}/move`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  search: (query: string) =>
    fetchApi<SearchResponse>(`/search?q=${encodeURIComponent(query)}`),

  exportBoard: () => {
    window.open(`${API_URL}/api/board/export`, '_blank');
  },
};
