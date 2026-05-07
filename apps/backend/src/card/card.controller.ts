import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { CardService } from './card.service';
import { BoardGateway } from '../board/board.gateway';
import type { CreateCardDto, UpdateCardDto, MoveCardDto } from '@kanban/types';

@Controller('cards')
export class CardController {
  constructor(
    private cardService: CardService,
    private boardGateway: BoardGateway,
  ) {}

  @Post()
  async createCard(@Body() dto: CreateCardDto) {
    const card = await this.cardService.createCard(dto);
    this.boardGateway.broadcastCardCreated(card);
    return { card };
  }

  @Get(':id')
  async getCard(@Param('id') id: string) {
    const card = await this.cardService.getCard(id);
    return { card };
  }

  @Patch(':id')
  async updateCard(@Param('id') id: string, @Body() dto: UpdateCardDto) {
    const card = await this.cardService.updateCard(id, dto);
    this.boardGateway.broadcastCardUpdated(card);
    return { card };
  }

  @Delete(':id')
  async deleteCard(@Param('id') id: string) {
    const { cardId, columnId } = await this.cardService.deleteCard(id);
    this.boardGateway.broadcastCardDeleted(cardId, columnId);
    return { success: true };
  }

  @Patch(':id/move')
  async moveCard(@Param('id') id: string, @Body() dto: MoveCardDto) {
    const { card, fromColumnId, toColumnId } = await this.cardService.moveCard(
      id,
      dto,
    );
    this.boardGateway.broadcastCardMoved(card, fromColumnId, toColumnId);
    return { card };
  }
}
