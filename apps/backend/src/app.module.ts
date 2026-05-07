import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { BoardModule } from './board/board.module';
import { CardModule } from './card/card.module';
import { SearchModule } from './search/search.module';

@Module({
  imports: [PrismaModule, BoardModule, CardModule, SearchModule],
})
export class AppModule {}
