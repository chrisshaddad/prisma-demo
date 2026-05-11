import { faker } from "@faker-js/faker";
import { prisma } from "./lib/prisma";

async function main() {
  
  const publisher = await prisma.publisher.create({
    data: {
      name: faker.company.name(),
    },
  });

  console.log("Created publisher:", publisher);

  
  const genre1 = await prisma.genre.create({
    data: {
      name: "Fantasy",
    },
  });

  const genre2 = await prisma.genre.create({
    data: {
      name: "Sci-Fi",
    },
  });

  console.log("Created genres:", genre1, genre2);

  
  const author = await prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
    },
  });

  console.log("Created author:", author);

  
  const book = await prisma.book.create({
    data: {
      title: faker.book.title(),

      // relations
      author: {
        connect: { id: author.id },
      },

      publisher: {
        connect: { id: publisher.id },
      },

      genres: {
        connect: [{ id: genre1.id }, { id: genre2.id }],
      },
    },
    include: {
      author: true,
      publisher: true,
      genres: true,
    },
  });

  console.log("Created book:", book);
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