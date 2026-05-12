-- This is an empty migration.
CREATE VIEW "PopularBooks" AS
    SELECT
        "bookId",
        "title",
        AVG("rating") AS average_rating,
        COUNT(*) AS review_count
    FROM
        "Book" JOIN "Review"
        ON "Book"."id" = "Review"."bookId"
    GROUP BY "bookId", "title"
        HAVING AVG("rating") >= 4.0
