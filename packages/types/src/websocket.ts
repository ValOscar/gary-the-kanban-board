import type { Card } from './models.js';

export enum WsEventType {
  CARD_CREATED = 'card:created',
  CARD_UPDATED = 'card:updated',
  CARD_DELETED = 'card:deleted',
  CARD_MOVED = 'card:moved',
  USER_JOINED = 'user:joined',
  USER_LEFT = 'user:left',
  BOARD_UPDATED = 'board:updated',
}

export interface WsCardCreatedPayload {
  card: Card;
}

export interface WsCardUpdatedPayload {
  card: Card;
}

export interface WsCardDeletedPayload {
  cardId: string;
  columnId: string;
}

export interface WsCardMovedPayload {
  card: Card;
  fromColumnId: string;
  toColumnId: string;
}

export interface WsUserJoinedPayload {
  userId: string;
  timestamp: Date;
}

export interface WsUserLeftPayload {
  userId: string;
  timestamp: Date;
}

export type WsPayload =
  | WsCardCreatedPayload
  | WsCardUpdatedPayload
  | WsCardDeletedPayload
  | WsCardMovedPayload
  | WsUserJoinedPayload
  | WsUserLeftPayload;

export interface WsMessage<T = WsPayload> {
  event: WsEventType;
  data: T;
}
