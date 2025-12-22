import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  // Create publishers
  const publishers = [];
  for (let i = 0; i < 5; i++) {
    const publisher = await prisma.publisher.create({
      data: {
        name: faker.company.name(),
      },
    });
    publishers.push(publisher);
  }

  // Create genres
  const genres = [];
  const genreSet = new Set<string>();
  while (genres.length < 10) {
    const genreName = faker.book.genre();
    if (!genreSet.has(genreName)) {
      genreSet.add(genreName);
      const genre = await prisma.genre.create({
        data: {
          name: genreName,
        },
      });
      genres.push(genre);
    }
  }

  // Create users
  const users = [];
  for (let i = 0; i < 20; i++) {
    const user = await prisma.user.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
      },
    });
    users.push(user);
  }

  // Create authors with books
  const books = [];
  for (let i = 0; i < 10; i++) {
    const author = await prisma.author.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        books: {
          create: {
            title: faker.book.title(),
            publisherId: faker.helpers.arrayElement(publishers).id,
            genres: {
              connect: faker.helpers.arrayElements(genres, { min: 1, max: 3 }).map(g => ({ id: g.id })),
            },
          },
        },
      },
      include: {
        books: {
          include: {
            genres: true,
          },
        },
      },
    });
    books.push(...author.books);
    console.log("Created author:", author);
  }

  // Create reviews
  for (const book of books) {
    const numReviews = faker.number.int({ min: 0, max: 5 });
    for (let i = 0; i < numReviews; i++) {
      await prisma.review.create({
        data: {
          rating: faker.number.int({ min: 1, max: 5 }),
          comment: faker.lorem.sentences(2),
          bookId: book.id,
          userId: faker.helpers.arrayElement(users).id,
        },
      });
    }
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
