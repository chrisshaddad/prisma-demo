import { faker } from "@faker-js/faker";
import { prisma } from "./lib/prisma";

async function main() {
  // 1. Create a publisher first — no dependencies
  const publisher = await prisma.publisher.create({
    data: {
      name: faker.company.name(),
    },
  });

  // 2. Create genres — no dependencies
  const genres = await Promise.all(
    ["Fiction", "Non-Fiction", "Mystery", "Sci-Fi", "Fantasy"].map((name) =>
      prisma.genre.create({ data: { name } })
    )
  );

  // 3. Create author with a book — book connects to publisher and genres
  // Publisher and genres must exist before we can connect them
  const author = await prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      books: {
        create: {
          title: faker.book.title(),
          publisher: {
            connect: { id: publisher.id },
          },
          genres: {
            connect: [{ id: genres[0].id }, { id: genres[1].id }],
          },
        },
      },
    },
    include: {
      books: true,
    },
  });

  // 4. Create a user — no dependencies
  const user = await prisma.user.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
    },
  });

  // 5. Create a review — needs both user and book to exist first
  const review = await prisma.review.create({
    data: {
      rating: faker.number.int({ min: 1, max: 5 }),
      comment: faker.lorem.sentence(),
      user: { connect: { id: user.id } },
      book: { connect: { id: author.books[0].id } },
    },
  });

  console.log("Created publisher:", publisher);
  console.log("Created genres:", genres);
  console.log("Created author with book:", author);
  console.log("Created user:", user);
  console.log("Created review:", review);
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
