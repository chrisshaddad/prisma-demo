import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  const publisher = await prisma.publisher.create({
    data: {
      name: faker.company.name(),
      country: faker.location.country(),
      city: faker.location.city(),
      website: faker.internet.url(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      foundedAt: faker.date.past({ years: 100 }),
    },
  });

  const genres = await Promise.all(
    ["Fiction", "Mystery", "Science Fiction"].map((name) =>
      prisma.genre.create({ data: { name } })
    )
  );

  const author = await prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      books: {
        create: {
          title: faker.book.title(),
          publisherId: publisher.id,
          genres: {
            connect: genres.map((g) => ({ id: g.id })),
          },
        },
      },
    },
    include: {
      books: true,
    },
  });

  const book = author.books[0];

  const users = await Promise.all(
    Array.from({ length: 3 }).map(() =>
      prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
        },
      })
    )
  );

  const reviews = await Promise.all(
    users.map((user) =>
      prisma.review.create({
        data: {
          rating: faker.number.int({ min: 1, max: 5 }),
          comment: faker.lorem.sentence(),
          userId: user.id,
          bookId: book.id,
        },
      })
    )
  );

  console.log("Created publisher:", publisher);
  console.log("Created author:", author);
  console.log("Created users:", users);
  console.log("Created reviews:", reviews);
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
