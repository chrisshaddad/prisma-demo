import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

const GENRE_POOL = [
  "Fantasy",
  "Science Fiction",
  "Mystery",
  "Thriller",
  "Romance",
  "Historical",
  "Biography",
  "Horror",
  "Poetry",
  "Self-Help",
];

async function main() {
  const genres = await Promise.all(
    GENRE_POOL.map((name) =>
      prisma.genre.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );

  const publishers = await Promise.all(
    Array.from({ length: 3 }).map(() =>
      prisma.publisher.create({
        data: { name: faker.company.name() },
      }),
    ),
  );

  const users = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
        },
      }),
    ),
  );

  for (let i = 0; i < 5; i++) {
    const publisher = faker.helpers.arrayElement(publishers);
    const bookGenres = faker.helpers.arrayElements(genres, { min: 1, max: 3 });

    const author = await prisma.author.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        books: {
          create: Array.from({ length: faker.number.int({ min: 1, max: 3 }) }).map(() => ({
            title: faker.book.title(),
            publisher: { connect: { id: publisher.id } },
            genres: { connect: bookGenres.map((g) => ({ id: g.id })) },
          })),
        },
      },
      include: { books: true },
    });

    for (const book of author.books) {
      const reviewers = faker.helpers.arrayElements(users, { min: 2, max: 6 });
      // Skew ratings high so some books cross the avg > 4 threshold for the view.
      const ratings = reviewers.map(() => faker.number.int({ min: 3, max: 5 }));
      await Promise.all(
        reviewers.map((user, idx) =>
          prisma.review.create({
            data: {
              rating: ratings[idx],
              comment: faker.lorem.sentences({ min: 1, max: 2 }),
              book: { connect: { id: book.id } },
              user: { connect: { id: user.id } },
            },
          }),
        ),
      );
    }
  }

  const popular = await prisma.popularBook.findMany({
    orderBy: { averageRating: "desc" },
  });

  console.log(`Seeded ${publishers.length} publishers, ${genres.length} genres, ${users.length} users.`);
  console.log(`Popular books (avg rating > 4): ${popular.length}`);
  console.table(popular);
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
