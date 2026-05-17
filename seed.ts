import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {

  //Create genres
await prisma.genre.createMany({
  data: Array.from({ length: 5 }).map(() => ({
    name: faker.book.genre(),
  })),
    skipDuplicates: true,
});
const genres = await prisma.genre.findMany();

  //Create a publisher
    const publisher = await prisma.publisher.create({
    data: {
      name: faker.company.name(),
    },
  });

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
            // Connect the book to existing genres
            connect: genres.map((genre) => ({ id: genre.id })),
          },
        },
      },
    },
    include: {
      books: true,
    },
  });
  //Create Reviews
await prisma.review.createMany({
  data: Array.from({ length: 5 }).map(() => ({
    rating: faker.number.int({ min: 1, max: 5 }),
    comment: faker.lorem.sentence(),
    bookId: author.books[0].id,
  })),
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
