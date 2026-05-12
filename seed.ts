import { faker } from "@faker-js/faker";
import { prisma } from "./lib/prisma";

const GENRES = [
  "Science Fiction",
  "Fantasy",
  "Mystery",
  "Romance",
  "Nonfiction",
  "Thriller",
  "Historical",
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: T[]) {
  return items[randomInt(0, items.length - 1)];
}

function sample<T>(items: T[], count: number) {
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

async function main() {
  console.log("Cleaning database...");
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();
  await prisma.publisher.deleteMany();
  await prisma.user.deleteMany();
  await prisma.genre.deleteMany();

  console.log("Seeding genres...");
  const genres = await prisma.genre.createMany({
    data: GENRES.map((name) => ({ name })),
  });
  const allGenres = await prisma.genre.findMany();

  console.log("Seeding publishers...");
  const publishers = await prisma.$transaction(
    [...Array(4)].map(() =>
      prisma.publisher.create({
        data: {
          name: faker.company.name(),
          email: faker.internet.email(),
        },
      }),
    ),
  );

  console.log("Seeding users...");
  const users = await prisma.$transaction(
    [...Array(50)].map(() =>
      prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
        },
      }),
    ),
  );

  console.log("Seeding authors with books & reviews...");
  const authors = await prisma.$transaction(
    [...Array(10)].map((_, authorIndex) => {
      const authorEmail = faker.internet.email();
      const authorName = faker.person.fullName();

      const books = [...Array(5)].map(() => {
        const selectedPublisher = pickRandom(publishers);
        const selectedGenres = sample(allGenres, randomInt(1, 3));
        const reviewCount = randomInt(2, 50);

        return {
          title: faker.book.title(),
          publisher: {
            connect: { id: selectedPublisher.id },
          },
          genres: {
            connect: selectedGenres.map((genre) => ({ id: genre.id })),
          },
          reviews: {
            create: [...Array(reviewCount)].map(() => ({
              rating: randomInt(3, 5), // Bias towards higher ratings for better seed data
              comment: faker.lorem.sentences(randomInt(1, 3)),
              user: {
                connect: { id: pickRandom(users).id },
              },
            })),
          },
        };
      });

      return prisma.author.create({
        data: {
          name: authorName,
          email: authorEmail,
          books: {
            create: books,
          },
        },
      });
    }),
  );

  console.log(
    `Created ${authors.length} authors, ${publishers.length} publishers, ${users.length} users, & ${allGenres.length} genres`,
  );

  const bookCount = await prisma.book.count();
  const reviewCount = await prisma.review.count();

  console.log(`Seed complete: ${bookCount} books, ${reviewCount} reviews`);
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
