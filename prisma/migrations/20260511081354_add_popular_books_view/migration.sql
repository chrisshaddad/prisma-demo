CREATE VIEW "PopularBooks" AS
SELECT
  b."id",
  b."title",
  AVG(r."rating") AS "averageRating"
FROM "Book" b
JOIN "Review" r ON b."id" = r."bookId"
GROUP BY b."id", b."title"
HAVING AVG(r."rating") > 4;