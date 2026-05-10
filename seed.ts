import { faker } from "@faker-js/faker";
import { prisma } from "./lib/prisma";

async function main() {
  // Clear DB (dev only)
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.publisher.deleteMany();
  await prisma.author.deleteMany();

  // Only Cooking, Science, Programming genres
  const genres = await Promise.all(
    ["Cooking", "Science", "Programming"].map((name) =>
      prisma.genre.create({ data: { name } })
    )
  );

  // Create Publishers
  const publishers = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      prisma.publisher.create({
        data: {
          name: faker.company.name(),
        },
      })
    )
  );

  // Create Authors
  const authors = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.author.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email().toLowerCase(),
        },
      })
    )
  );

  // Custom book titles (no fantasy/sci-fi)
  const cookingBooks = [
    "The Everyday Cookbook",
    "Baking Basics",
    "Mediterranean Cooking Made Simple",
    "The Art of Home Cooking",
    "Quick & Healthy Meals",
    "Sauces and Seasonings Guide",
    "The Complete Pasta Handbook",
    "Bread Making for Beginners",
  ];

  const scienceBooks = [
    "Introduction to Physics",
    "Fundamentals of Chemistry",
    "Biology Essentials",
    "Astronomy for Students",
    "Earth Science Explained",
    "Genetics and Evolution",
    "Scientific Thinking and Method",
    "Mathematics for Scientists",
  ];

  const programmingBooks = [
    "Learning TypeScript",
    "JavaScript Fundamentals",
    "Data Structures and Algorithms",
    "Clean Code Principles",
    "Database Design Basics",
    "Web Development with Node.js",
    "Introduction to SQL",
    "Practical Software Engineering",
  ];

  const allBookTitles = [...cookingBooks, ...scienceBooks, ...programmingBooks];

  // Create Books
  const books = await Promise.all(
    allBookTitles.map(async (title) => {
      const author = faker.helpers.arrayElement(authors);
      const publisher = faker.helpers.arrayElement(publishers);

      // Assign genre based on category
      let selectedGenreName: string;

      if (cookingBooks.includes(title)) selectedGenreName = "Cooking";
      else if (scienceBooks.includes(title)) selectedGenreName = "Science";
      else selectedGenreName = "Programming";

      const selectedGenre = genres.find((g) => g.name === selectedGenreName);

      return prisma.book.create({
        data: {
          title,
          authorId: author.id,
          publisherId: publisher.id,
          genres: {
            connect: [{ id: selectedGenre!.id }],
          },
        },
      });
    })
  );

  // Create Reviews
  await Promise.all(
    books.map(async (book) => {
      const reviewCount = faker.number.int({ min: 2, max: 10 });

      await prisma.review.createMany({
        data: Array.from({ length: reviewCount }).map(() => ({
          bookId: book.id,
          reviewerName: faker.person.fullName(),
          rating: faker.number.int({ min: 3, max: 5 }), // keep reviews realistic (mostly positive)
          comment: faker.lorem.sentences({ min: 1, max: 3 }),
        })),
      });
    })
  );

  console.log("Database seeded successfully with Cooking, Science, and Programming books.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });