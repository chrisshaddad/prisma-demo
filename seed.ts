import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  const publisher = await prisma.publisher.create({
    data: {
      name: faker.company.name(),
    },
  });

  const genres = await Promise.all(
    ["Fantasy", "Science Fiction", "Mystery", "History"].map((name) =>
      prisma.genre.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    )
  );

  // Create a new author with a book
  const author = await prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      books: {
        create: {
          title: faker.book.title(),
          publisherId: publisher.id,
          genres: {
            connect: [
              { id: genres[0].id },
              { id: genres[1].id },
            ],
          },
          reviews: {
            create: [
              { rating: 5, comment: "Amazing read!" },
              { rating: 4, comment: "Great, but a bit long." },
              { rating: 5, comment: "I loved every page." }
            ]
          }
        },
      },
    },
    include: {
      books: {
        include: {
          publisher: true,
          genres: true,
          reviews: true,
        },
      },
    },
  });

  console.log("Created author:", author);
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
