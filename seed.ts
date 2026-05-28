import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  const publishers = [];
  for (let i = 0; i < 3; i++) {
    const publisher = await prisma.publisher.create({
      data: {
        name: faker.company.name(),
        city: faker.location.city(),
        state: faker.location.state(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
      },
    });
    publishers.push(publisher);
  }

  const genreNames = new Set<string>();
  while (genreNames.size < 5) {
    genreNames.add(faker.book.genre());
  }

  const genres = [];
  for (const name of genreNames) {
    const genre = await prisma.genre.create({
      data: { name },
    });
    genres.push(genre);
  }

  const allBooks = [];
  for (let i = 0; i < 3; i++) {
    const author = await prisma.author.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        books: {
          create: [
            {
              title: faker.book.title(),
              publisherId: faker.helpers.arrayElement(publishers).id,
              genre: {
                create: { genreId: faker.helpers.arrayElement(genres).id },
              },
            },
            {
              title: faker.book.title(),
              publisherId: faker.helpers.arrayElement(publishers).id,
              genre: {
                create: { genreId: faker.helpers.arrayElement(genres).id },
              },
            },
          ],
        },
      },
      include: { books: true },
    });
    allBooks.push(...author.books);
  }

  for (const book of allBooks) {
    for (let i = 0; i < 4; i++) {
      await prisma.review.create({
        data: {
          reviewer: faker.person.fullName(),
          rating: faker.number.int({ min: 1, max: 5 }),
          comment: faker.lorem.sentence(),
          bookId: book.id,
        },
      });
    }
  }

  const popularBooks = await prisma.popularBooks.findMany();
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
