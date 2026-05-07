import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { BoardService } from './board.service';

@Controller('board')
export class BoardController {
  constructor(private boardService: BoardService) {}

  @Get()
  async getBoard() {
    const board = await this.boardService.getBoard();
    return { board };
  }

  @Get('export')
  async exportBoard(@Res() res: Response) {
    const exportData = await this.boardService.exportBoard();

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=kanban-board.json',
    );

    return res.json(exportData);
  }
}
