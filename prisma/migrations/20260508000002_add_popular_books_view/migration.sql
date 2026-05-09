-- CreateView: popular_books shows books with average rating > 4
CREATE VIEW "popular_books" AS
SELECT
  b.id,
  b.title,
  b."authorId",
  b."publisherId",
  b."createdAt",
  b."updatedAt",
  ROUND(AVG(r.rating)::numeric, 2) AS "averageRating",
  COUNT(r.id)::int AS "reviewCount"
FROM "Book" b
JOIN "Review" r ON r."bookId" = b.id
GROUP BY b.id, b.title, b."authorId", b."publisherId", b."createdAt", b."updatedAt"
HAVING AVG(r.rating) > 4;
