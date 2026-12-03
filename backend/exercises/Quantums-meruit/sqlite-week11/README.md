# CommunityHub Week 11 — SQLite Exercise

## Purpose

This is a standalone IYF Season 12 Week 11 SQL exercise. It demonstrates the basics of a relational database without changing or replacing the CommunityHub MongoDB/Mongoose implementation.

## Database and tables

The SQL creates a temporary exercise database and two related tables:

- `users` stores each author's numeric `id`, unique `username`, and unique `email`.
- `posts` stores a post `id`, its `user_id`, `title`, and `likes`.

`posts.user_id` is a foreign key that references `users.id`. This means each post must belong to an existing user.

## Run the SQL

SQLite CLI:

```bash
cd backend/exercises/Quantums-meruit/sqlite-week11
sqlite3 communityhub.db < communityhub.sqlite.sql
```

If `sqlite3` is unavailable, use the included standard-library Python verifier:

```bash
python verify.py
```

The verifier creates `communityhub.db`, executes the SQL file, and asserts the table counts, `WHERE`, `ORDER BY`, and `INNER JOIN` results. The SQL file includes `PRAGMA foreign_keys = ON`, recreates only the exercise tables, inserts sample records, and prints the query results.

## Queries demonstrated

- **SELECT users**: Retrieves every user.
- **SELECT posts**: Retrieves every post.
- **WHERE likes >= 5**: Filters posts to those with at least five likes.
- **WHERE user_id = 1**: Filters posts by one author using the foreign key.
- **ORDER BY likes DESC**: Sorts posts from the most to least liked.
- **INNER JOIN**: Combines posts and users so each post is displayed with its author username.

## Example expected results

Users:

| id | username | email |
|---:|---|---|
| 1 | maisori | maisori@example.com |
| 2 | amina | amina@example.com |
| 3 | brian | brian@example.com |

Posts:

| id | user_id | title | likes |
|---:|---:|---|---:|
| 1 | 1 | Hello SQL | 3 |
| 2 | 2 | Joins are fun | 7 |
| 3 | 1 | Second post | 1 |

Joined posts ordered by likes:

| post_id | title | likes | author |
|---:|---|---:|---|
| 2 | Joins are fun | 7 | amina |
| 1 | Hello SQL | 3 | maisori |
| 3 | Second post | 1 | maisori |

## SQL versus NoSQL

Relational SQL databases are preferable when data has clear, stable relationships and consistent fields, such as users and posts. SQL also provides strong integrity constraints and convenient joins for reporting and transactional workflows.

MongoDB and other NoSQL databases are useful for flexible or rapidly changing document structures and workloads that do not require the same relational joins.
