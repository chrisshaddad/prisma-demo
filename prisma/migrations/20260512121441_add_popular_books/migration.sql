CREATE OR REPLACE VIEW "PopularBooks" AS
    SELECT
        "bookId",
        "title",
        "Author"."id" AS authorId,
        "Author"."name" AS authorName,
        AVG("rating") AS avgRating,
        COUNT(*) AS reviewCount
    FROM
        ("Book" JOIN "Review"
        ON "Book"."id" = "Review"."bookId")
            JOIN "Author"
            ON "Book"."authorId" = "Author"."id"
    GROUP BY "bookId", "title", authorId, authorName
        HAVING AVG("rating") >= 4.0
        ORDER BY avgRating DESC, reviewCount DESC;
