-- Popular books: books with an average rating above 4.
CREATE OR REPLACE VIEW "PopularBook" AS
SELECT
    b."id"                       AS "id",
    b."title"                    AS "title",
    AVG(r."rating")::float       AS "averageRating",
    COUNT(r."id")::int           AS "reviewCount"
FROM "Book" b
JOIN "Review" r ON r."bookId" = b."id"
GROUP BY b."id", b."title"
HAVING AVG(r."rating") > 4;
