-- CreateView
CREATE VIEW "PopularBook" AS
SELECT
  b."id",
  b."title",
  AVG(r."rating")::double precision AS "averageRating",
  COUNT(r."id")::integer AS "reviewCount"
FROM "Book" b
INNER JOIN "Review" r ON r."bookId" = b."id"
GROUP BY b."id", b."title"
HAVING AVG(r."rating") > 4;
