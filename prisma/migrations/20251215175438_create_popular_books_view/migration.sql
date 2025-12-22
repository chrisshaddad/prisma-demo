-- This is an empty migration.
DROP VIEW IF EXISTS popular_books;

CREATE VIEW popular_books AS
SELECT 
  b.id,
  b.title,
  AVG(r.rating)::float as avg_rating
FROM "Book" b
JOIN "Review" r ON b.id = r."bookId"
GROUP BY b.id, b.title
HAVING AVG(r.rating) > 4;