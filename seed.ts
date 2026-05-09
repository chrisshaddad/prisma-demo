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

  console.log("Created publisher:", publisher);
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
