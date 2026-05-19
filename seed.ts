import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();
  await prisma.publisher.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();

  const publishers = await Promise.all(
    Array.from({ length: 3 }, () =>
      prisma.publisher.create({
        data: { name: faker.company.name() },
      }),
    ),
  );

  const genres = await Promise.all(
    Array.from({ length: 5 }, () =>
      prisma.genre.create({
        data: { name: `${faker.book.genre()}-${faker.string.alphanumeric(6)}` },
      }),
    ),
  );

  const users = await Promise.all(
    Array.from({ length: 8 }, () =>
      prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
        },
      }),
    ),
  );

  const books: { id: string; title: string }[] = [];

  for (let i = 0; i < 6; i++) {
    const author = await prisma.author.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        books: {
          create: {
            title: faker.book.title(),
            publisherId: faker.helpers.arrayElement(publishers).id,
            genres: {
              connect: faker.helpers
                .arrayElements(genres, { min: 1, max: 3 })
                .map((g) => ({ id: g.id })),
            },
          },
        },
      },
      include: { books: true },
    });

    books.push(...author.books);
    console.log(
      `Created author ${author.name} with book "${author.books[0]?.title}"`,
    );
  }

  for (const book of books) {
    const reviewCount = faker.number.int({ min: 2, max: 5 });
    const selectedUsers = faker.helpers.arrayElements(users, reviewCount);

    for (const user of selectedUsers) {
      const rating =
        book.id === books[0].id
          ? faker.number.int({ min: 4, max: 5 })
          : faker.number.int({ min: 1, max: 5 });

      await prisma.review.create({
        data: {
          rating,
          comment: faker.lorem.paragraph(),
          bookId: book.id,
          userId: user.id,
        },
      });
    }
  }

  console.log(
    `Seeded ${publishers.length} publishers, ${genres.length} genres, ${users.length} users, ${books.length} books`,
  );

  const popularBooks = await prisma.popularBook.findMany();
  console.log("Popular books (avg rating > 4):", popularBooks);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
