import { faker } from "@faker-js/faker";

import { prisma } from "./lib/prisma";

async function main() {
  // Create a new author with a book
  const author = await Promise.all(
    Array.from({length:10}, () =>
  
    prisma.author.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
    },
  })));
  
  const publisher = await Promise.all(
    Array.from({length:5}, () =>
  prisma.publisher.create({
    data: {
      name: faker.company.name(),
      email: faker.internet.email(),
    }
  })));
  

  const genre = await Promise.all(
    Array.from({length:5}, () =>
  prisma.genre.create({
    data: {
      name: faker.book.genre(),

    }
  })));
  
  const user = await Promise.all(
    Array.from({length:20}, () =>
  prisma.user.create({
    data: {
      name: faker.person.fullName(),
      email: faker.internet.email(),
    }
  })));

  const book = await Promise.all(
    Array.from({length:20}, () =>{
      const randomAuthor = author[Math.floor(Math.random() * author.length)];
      const randomPublisher = publisher[Math.floor(Math.random() * publisher.length)];
      const randomGenre = genre[Math.floor(Math.random() * genre.length)];
    return prisma.book.create({
    data:{
      title: faker.book.title(),
      authorId: randomAuthor.id,
      publisherId: randomPublisher.id,
      genres: {
        connect: {id: randomGenre.id}
      }
    }
  })}));


  const review = await Promise.all(
    Array.from({length:50}, () =>{
      const randomBook = book[Math.floor(Math.random() * book.length)];
      const randomUser = user[Math.floor(Math.random()* user.length)];
    
  return prisma.review.create({
    data:{
      rating: faker.number.int({min:1, max:5}),
      bookId: randomBook.id,
      userId: randomUser.id,
    }
  })}));
  console.log("Created author:", author);
  console.log("Created publisher:", publisher);
  console.log("Created genre:", genre);
  console.log("Created user:", user);
  console.log("Created book:", book);
  console.log("Created review:", review);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    throw e;
  });
