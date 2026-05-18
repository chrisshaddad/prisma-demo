create view popular_books as 
select 
    b.id as book_id,
    b.title as book_title,
    avg(r.rating) as average_rating
from "Book" b
join "Review" r on b.id = r."bookId"
group by b.id, b.title
having avg(r.rating) >= 4.0;