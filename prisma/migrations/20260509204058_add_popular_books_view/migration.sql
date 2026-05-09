CREATE VIEW "PopularBooks" AS
SELECT
  b.id,
  b.title,
  AVG(r.rating)  AS "averageRating",
  COUNT(r.id)    AS "reviewCount"
FROM "Book" b
JOIN "Review" r ON r."bookId" = b.id
GROUP BY b.id, b.title
HAVING AVG(r.rating) > 4;
