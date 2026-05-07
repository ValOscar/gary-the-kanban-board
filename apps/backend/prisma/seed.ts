import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.card.deleteMany();
  await prisma.column.deleteMany();
  await prisma.board.deleteMany();

  // Create a board with columns
  const board = await prisma.board.create({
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
      columns: true,
    },
  });

  const todoColumn = board.columns.find((c) => c.status === 'TODO')!;
  const inProgressColumn = board.columns.find((c) => c.status === 'IN_PROGRESS')!;
  const doneColumn = board.columns.find((c) => c.status === 'DONE')!;

  // Create sample cards
  await prisma.card.createMany({
    data: [
      {
        title: 'Set up project structure',
        description: 'Initialize the monorepo with NestJS backend and React frontend',
        position: 1,
        columnId: doneColumn.id,
      },
      {
        title: 'Design database schema',
        description: 'Create Prisma schema for boards, columns, and cards',
        position: 2,
        columnId: doneColumn.id,
      },
      {
        title: 'Implement drag and drop',
        description: 'Add @dnd-kit for card reordering between columns',
        position: 1,
        columnId: inProgressColumn.id,
      },
      {
        title: 'Add real-time sync',
        description: 'WebSocket connection for live updates across tabs',
        position: 2,
        columnId: inProgressColumn.id,
      },
      {
        title: 'Build search feature',
        description: 'Ctrl+K to search cards with highlighting',
        position: 1,
        columnId: todoColumn.id,
      },
      {
        title: 'Add keyboard shortcuts',
        description: 'N for new card, arrow keys for navigation',
        position: 2,
        columnId: todoColumn.id,
      },
      {
        title: 'Implement undo/redo',
        description: 'Ctrl+Z and Ctrl+Shift+Z for undo/redo actions',
        position: 3,
        columnId: todoColumn.id,
      },
    ],
  });

  console.log('Database seeded successfully!');
  console.log(`Board ID: ${board.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
