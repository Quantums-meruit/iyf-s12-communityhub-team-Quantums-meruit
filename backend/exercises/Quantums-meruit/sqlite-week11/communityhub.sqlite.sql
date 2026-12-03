-- CommunityHub Week 11 standalone SQLite exercise
-- This file uses SQLite syntax and does not connect to MongoDB.

PRAGMA foreign_keys = ON;

-- Drop in reverse relationship order so the script can be rerun safely.
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE
);

CREATE TABLE posts (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    likes INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO users (id, username, email) VALUES
    (1, 'maisori', 'maisori@example.com'),
    (2, 'amina', 'amina@example.com'),
    (3, 'brian', 'brian@example.com');

INSERT INTO posts (id, user_id, title, likes) VALUES
    (1, 1, 'Hello SQL', 3),
    (2, 2, 'Joins are fun', 7),
    (3, 1, 'Second post', 1);

-- SELECT: retrieve all users.
SELECT id, username, email
FROM users;

-- SELECT: retrieve all posts.
SELECT id, user_id, title, likes
FROM posts;

-- WHERE: retrieve posts with at least five likes.
SELECT id, title, likes
FROM posts
WHERE likes >= 5;

-- WHERE: retrieve posts written by maisori using her user id.
SELECT id, title, likes
FROM posts
WHERE user_id = 1;

-- ORDER BY: display posts from highest to lowest likes.
SELECT id, title, likes
FROM posts
ORDER BY likes DESC;

-- INNER JOIN: display posts alongside their authors.
SELECT
    posts.id AS post_id,
    posts.title,
    posts.likes,
    users.username AS author
FROM posts
INNER JOIN users ON posts.user_id = users.id
ORDER BY posts.likes DESC;
