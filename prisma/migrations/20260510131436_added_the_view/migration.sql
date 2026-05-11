CREATE VIEW popular_books AS
SELECT
  b.id,
  b.title,
  AVG(r.rating) as avg_rating
FROM "Book" b
JOIN "Review" r ON r."bookId" = b.id
GROUP BY b.id
HAVING AVG(r.rating) > 4;