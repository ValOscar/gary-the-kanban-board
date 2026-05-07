import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CardWithColumn, SearchResponse } from '@kanban/types';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(query: string): Promise<SearchResponse> {
    if (!query || query.trim().length === 0) {
      return { cards: [], query: '', total: 0 };
    }

    const searchTerm = query.trim().toLowerCase();

    const cards = await this.prisma.card.findMany({
      where: {
        OR: [
          { title: { contains: searchTerm } },
          { description: { contains: searchTerm } },
        ],
      },
      include: {
        column: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 20,
    });

    return {
      cards: cards as unknown as CardWithColumn[],
      query,
      total: cards.length,
    };
  }
}
