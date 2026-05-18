import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  const users = await prisma.user.createManyAndReturn({
    data: [
      {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        userName: faker.internet.username(),
        email: faker.internet.email(),
        password: faker.internet.password(),
        dateOfBirth: faker.date.birthdate(),
      },
      {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        userName: faker.internet.username(),
        email: faker.internet.email(),
        password: faker.internet.password(),
        dateOfBirth: faker.date.birthdate(),
      },
      {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        userName: faker.internet.username(),
        email: faker.internet.email(),
        password: faker.internet.password(),
        dateOfBirth: faker.date.birthdate(),
      },
    ],
  });

  // Create a new author with 3 books and reviews linked to users
  const author = await prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      books: {
        create: [
          {
            title: faker.book.title(),
            publisher: {
              create: {
                name: faker.company.name(),
              },
            },
            genres: {
              create: [{ name: faker.book.genre() }],
            },
            reviews: {
              create: [
                {
                  rating: faker.number.int({ min: 1, max: 5 }),
                  comment: faker.lorem.sentence(),
                  user: { connect: { id: users[0].id } },
                },
                {
                  rating: faker.number.int({ min: 1, max: 5 }),
                  comment: faker.lorem.sentence(),
                  user: { connect: { id: users[1].id } },
                },
                {
                  rating: faker.number.int({ min: 1, max: 5 }),
                  comment: faker.lorem.sentence(),
                  user: { connect: { id: users[2].id } },
                },
              ],
            },
          },
          {
            title: faker.book.title(),
            publisher: {
              create: {
                name: faker.company.name(),
              },
            },
            genres: {
              create: [{ name: faker.book.genre() }],
            },
            reviews: {
              create: [
                {
                  rating: faker.number.int({ min: 1, max: 5 }),
                  comment: faker.lorem.sentence(),
                  user: { connect: { id: users[0].id } },
                },
                {
                  rating: faker.number.int({ min: 1, max: 5 }),
                  comment: faker.lorem.sentence(),
                  user: { connect: { id: users[1].id } },
                },
              ],
            },
          },
          {
            title: faker.book.title(),
            publisher: {
              create: {
                name: faker.company.name(),
              },
            },
            genres: {
              create: [{ name: faker.book.genre() }],
            },
            reviews: {
              create: [
                {
                  rating: faker.number.int({ min: 1, max: 5 }),
                  comment: faker.lorem.sentence(),
                  user: { connect: { id: users[2].id } },
                },
              ],
            },
          },
        ],
      },
    },
    include: {
      books: {
        include: {
          reviews: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  });

  console.log("Created users:", users.length);
  console.log("Created author with books:", author);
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
