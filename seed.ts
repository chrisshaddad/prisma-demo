import { faker } from "@faker-js/faker";
import { prisma } from "./lib/prisma";

async function main() {
  // Create genres
  const genreNames = [
    "Fiction",
    "Non-Fiction",
    "Mystery",
    "Science Fiction",
    "Romance",
    "Thriller",
    "Fantasy",
    "Biography",
  ];

  const genres = await Promise.all(
    genreNames.map((name) => prisma.genre.create({ data: { name } }))
  );

  console.log(`Created ${genres.length} genres`);

  // Create publishers
  const publishers = await Promise.all(
    Array.from({ length: 3 }).map(() =>
      prisma.publisher.create({
        data: { name: faker.company.name() },
      })
    )
  );

  console.log(`Created ${publishers.length} publishers`);

  // Create authors with books and reviews
  for (let i = 0; i < 5; i++) {
    const author = await prisma.author.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        books: {
          create: Array.from({
            length: faker.number.int({ min: 1, max: 3 }),
          }).map(() => ({
            title: faker.book.title(),
            publisherId: faker.helpers.arrayElement(publishers).id,
            genres: {
              connect: faker.helpers
                .arrayElements(genres, { min: 1, max: 3 })
                .map((g) => ({ id: g.id })),
            },
            reviews: {
              create: Array.from({
                length: faker.number.int({ min: 2, max: 5 }),
              }).map(() => ({
                rating: faker.number.int({ min: 1, max: 5 }),
                comment: faker.lorem.sentence(),
              })),
            },
          })),
        },
      },
      include: {
        books: {
          include: {
            genres: true,
            reviews: true,
            publisher: true,
          },
        },
      },
    });

    console.log(
      `Created author: ${author.name} with ${author.books.length} book(s)`
    );
  }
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
