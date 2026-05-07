import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Card, CreateCardDto, UpdateCardDto, MoveCardDto } from '@kanban/types';

@Injectable()
export class CardService {
  constructor(private prisma: PrismaService) {}

  async createCard(dto: CreateCardDto): Promise<Card> {
    // If no position specified, add to end
    let position = dto.position;
    if (position === undefined) {
      const lastCard = await this.prisma.card.findFirst({
        where: { columnId: dto.columnId },
        orderBy: { position: 'desc' },
      });
      position = lastCard ? lastCard.position + 1 : 1;
    }

    const card = await this.prisma.card.create({
      data: {
        title: dto.title,
        description: dto.description,
        columnId: dto.columnId,
        position,
      },
    });

    return card as unknown as Card;
  }

  async updateCard(id: string, dto: UpdateCardDto): Promise<Card> {
    const card = await this.prisma.card.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    const updated = await this.prisma.card.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
    });

    return updated as unknown as Card;
  }

  async deleteCard(id: string): Promise<{ cardId: string; columnId: string }> {
    const card = await this.prisma.card.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    await this.prisma.card.delete({ where: { id } });

    return { cardId: id, columnId: card.columnId };
  }

  async moveCard(
    id: string,
    dto: MoveCardDto,
  ): Promise<{ card: Card; fromColumnId: string; toColumnId: string }> {
    const card = await this.prisma.card.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }

    const fromColumnId = card.columnId;

    const updated = await this.prisma.card.update({
      where: { id },
      data: {
        columnId: dto.columnId,
        position: dto.position,
      },
    });

    return {
      card: updated as unknown as Card,
      fromColumnId,
      toColumnId: dto.columnId,
    };
  }

  async getCard(id: string): Promise<Card> {
    const card = await this.prisma.card.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`Card with ID ${id} not found`);
    }
    return card as unknown as Card;
  }
}
