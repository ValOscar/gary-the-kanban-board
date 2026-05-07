import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import {
  WsEventType,
  type Card,
  type WsCardCreatedPayload,
  type WsCardUpdatedPayload,
  type WsCardDeletedPayload,
  type WsCardMovedPayload,
} from '@kanban/types';

@WebSocketGateway({
  namespace: '/board',
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
})
export class BoardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Set<string>();

  handleConnection(client: Socket) {
    this.connectedClients.add(client.id);
    console.log(`Client connected: ${client.id} (${this.connectedClients.size} total)`);

    // Notify all clients of new user
    this.server.emit(WsEventType.USER_JOINED, {
      userId: client.id,
      timestamp: new Date(),
    });
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`Client disconnected: ${client.id} (${this.connectedClients.size} total)`);

    // Notify all clients of user leaving
    this.server.emit(WsEventType.USER_LEFT, {
      userId: client.id,
      timestamp: new Date(),
    });
  }

  broadcastCardCreated(card: Card) {
    const payload: WsCardCreatedPayload = { card };
    this.server.emit(WsEventType.CARD_CREATED, payload);
  }

  broadcastCardUpdated(card: Card) {
    const payload: WsCardUpdatedPayload = { card };
    this.server.emit(WsEventType.CARD_UPDATED, payload);
  }

  broadcastCardDeleted(cardId: string, columnId: string) {
    const payload: WsCardDeletedPayload = { cardId, columnId };
    this.server.emit(WsEventType.CARD_DELETED, payload);
  }

  broadcastCardMoved(card: Card, fromColumnId: string, toColumnId: string) {
    const payload: WsCardMovedPayload = { card, fromColumnId, toColumnId };
    this.server.emit(WsEventType.CARD_MOVED, payload);
  }

  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }
}
