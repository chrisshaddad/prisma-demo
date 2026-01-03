-- view for "popular books" (rating > 4)
DROP VIEW IF EXISTS popular_books;

CREATE VIEW popular_books AS
SELECT
  b."id"          ,
  b."title"       ,
  AVG(r."rating")::float8,
  COUNT(r."id")
FROM "Book" b
JOIN "Review" r ON r."bookId" = b."id"
GROUP BY b."id", b."title"
HAVING AVG(r."rating") > 4;
