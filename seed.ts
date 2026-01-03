import { faker } from "@faker-js/faker";
import { prisma } from "./lib/prisma";

async function main() {
  // Create publisher
  const publisher = await prisma.publisher.create({
    data: {
      name: `${faker.company.name()} ${faker.string.alphanumeric(6)}`,
    },
  });

  // Create genres
  const genres = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      prisma.genre.create({
        data: {
          name: `${faker.book.genre()}-${faker.string.alphanumeric(6)}`,
        },
      })
    )
  );

  // Create author + book
  const author = await prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email({ allowSpecialCharacters: false }),
      books: {
        create: {
          title: faker.book.title(),
          publisher: { connect: { id: publisher.id } },
          genres: {
            connect: faker.helpers
              .arrayElements(genres, faker.number.int({ min: 1, max: 3 }))
              .map((g) => ({ id: g.id })),
          },
        },
      },
    },
    include: { books: true },
  });

  const book = author.books[0];

  // Create users
  const users = await Promise.all(
    Array.from({ length: 3 }).map(() =>
      prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email({ allowSpecialCharacters: false }),
        },
      })
    )
  );

  // Create reviews (one per user per book)
await Promise.all(
  users.map((user, index) =>
    prisma.review.create({
      data: {
        rating: index === 0 ? 5 : faker.number.int({ min: 4, max: 5 }),
        comment: faker.lorem.sentence(),
        user: { connect: { id: user.id } },
        book: { connect: { id: book.id } },
      },
    })
  )
);

  console.log("Seed completed with reviews.");
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
