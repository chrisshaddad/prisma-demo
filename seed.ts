import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

const BOOK_COUNT = 10;
const REVIEWS_PER_BOOK = 10;

async function main() {
  console.log(
    `\nSeeding: ${BOOK_COUNT} books (each with its own author & publisher), ${REVIEWS_PER_BOOK} reviews per book.\n`,
  );

  let ratingSumTotal = 0;

  for (let i = 0; i < BOOK_COUNT; i++) {
    const author = await prisma.author.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        books: {
          create: {
            title: faker.book.title(),
            publisher: {
              create: {
                name: faker.company.name(),
              },
            },
            genres: {
              create: {
                name: faker.lorem.word(),
              },
            },
          },
        },
      },
      include: {
        books: {
          include: { publisher: true },
        },
      },
    });

    const book = author.books[0];
    const publisherName = book.publisher.name;

    let ratingSumBook = 0;

    for (let j = 0; j < REVIEWS_PER_BOOK; j++) {
      const rating = faker.number.int({ min: 3, max: 5 });
      ratingSumBook += rating;
      ratingSumTotal += rating;

      await prisma.review.create({
        data: {
          userName: faker.person.fullName(),
          bookId: book.id,
          rating,
          comment: faker.lorem.sentence(),
        },
      });
    }

    const avgBook = ratingSumBook / REVIEWS_PER_BOOK;

    console.log(
      `  ${String(i + 1).padStart(2, " ")}/${BOOK_COUNT}  "${book.title}"  —  ${author.name}  ·  ${publisherName}  ·  ${REVIEWS_PER_BOOK} reviews  ·  avg rating ${avgBook.toFixed(2)}`,
    );
  }

  const totalReviews = BOOK_COUNT * REVIEWS_PER_BOOK;
  const avgOverall = ratingSumTotal / totalReviews;
  console.log(
    `\nDone. ${BOOK_COUNT} authors, ${BOOK_COUNT} books, ${BOOK_COUNT} publishers, ${totalReviews} reviews, overall avg rating ${avgOverall.toFixed(2)}.\n`,
  );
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
