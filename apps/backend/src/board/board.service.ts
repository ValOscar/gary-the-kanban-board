import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Board, ExportResponse } from '@kanban/types';

@Injectable()
export class BoardService {
  constructor(private prisma: PrismaService) {}

  async getBoard(): Promise<Board> {
    const board = await this.prisma.board.findFirst({
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            cards: {
              orderBy: { position: 'asc' },
            },
          },
        },
      },
    });

    if (!board) {
      // Create default board if none exists
      return this.createDefaultBoard();
    }

    return board as unknown as Board;
  }

  private async createDefaultBoard(): Promise<Board> {
    const board = await this.prisma.board.create({
      data: {
        name: 'My Kanban Board',
        columns: {
          create: [
            { name: 'To Do', status: 'TODO', position: 0 },
            { name: 'In Progress', status: 'IN_PROGRESS', position: 1 },
            { name: 'Done', status: 'DONE', position: 2 },
          ],
        },
      },
      include: {
        columns: {
          orderBy: { position: 'asc' },
          include: {
            cards: {
              orderBy: { position: 'asc' },
            },
          },
        },
      },
    });

    return board as unknown as Board;
  }

  async exportBoard(): Promise<ExportResponse> {
    const board = await this.getBoard();

    return {
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
      board,
    };
  }
}
