import sqlite3
from pathlib import Path

exercise_dir = Path(__file__).parent
sql_path = exercise_dir / "communityhub.sqlite.sql"
database_path = exercise_dir / "communityhub.db"

with sqlite3.connect(database_path) as connection:
    connection.execute("PRAGMA foreign_keys = ON")
    connection.executescript(sql_path.read_text(encoding="utf-8"))

    users = connection.execute(
        "SELECT id, username, email FROM users ORDER BY id"
    ).fetchall()
    posts = connection.execute(
        "SELECT id, user_id, title, likes FROM posts ORDER BY id"
    ).fetchall()
    popular_posts = connection.execute(
        "SELECT id, title, likes FROM posts WHERE likes >= 5"
    ).fetchall()
    ordered_posts = connection.execute(
        "SELECT id, title, likes FROM posts ORDER BY likes DESC"
    ).fetchall()
    joined_posts = connection.execute("""
        SELECT posts.id, posts.title, posts.likes, users.username
        FROM posts
        INNER JOIN users ON posts.user_id = users.id
        ORDER BY posts.likes DESC
    """).fetchall()

assert len(users) == 3, users
assert len(posts) == 3, posts
assert popular_posts == [(2, "Joins are fun", 7)], popular_posts
assert ordered_posts == [(2, "Joins are fun", 7), (1, "Hello SQL", 3), (3, "Second post", 1)], ordered_posts
assert joined_posts == [(2, "Joins are fun", 7, "amina"), (1, "Hello SQL", 3, "maisori"), (3, "Second post", 1, "maisori")], joined_posts

print("users:", users)
print("posts:", posts)
print("WHERE likes >= 5:", popular_posts)
print("ORDER BY likes DESC:", ordered_posts)
print("INNER JOIN:", joined_posts)
