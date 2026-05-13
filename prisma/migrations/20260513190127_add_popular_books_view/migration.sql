

CREATE VIEW popular_books AS
SELECT b.id, b.title, b."authorId", b."publisherId"
FROM "Book" b 
JOIN "Review" r ON b.id = r."bookId"
GROUP BY b.id, b.title, b."authorId", b."publisherId"
HAVING AVG(r.rating) > 4