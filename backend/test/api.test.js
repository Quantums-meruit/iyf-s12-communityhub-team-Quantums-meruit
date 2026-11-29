const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const app = require("../src/app");
const { comments, posts } = require("../src/data/store");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("CommunityHub API supports posts, users, comments, and validation", async (t) => {
  await t.test("serves health, redirect, and JSON not-found responses", async () => {
    const homeResponse = await fetch(`${baseUrl}/`);
    assert.equal(homeResponse.status, 200);

    const aboutResponse = await fetch(`${baseUrl}/about`);
    assert.equal(aboutResponse.status, 200);

    const healthResponse = await fetch(`${baseUrl}/api/health`);
    const health = await healthResponse.json();
    assert.equal(healthResponse.status, 200);
    assert.equal(health.status, "OK");
    assert.ok(Number.isFinite(Date.parse(health.timestamp)));

    const redirectResponse = await fetch(`${baseUrl}/old-page`, {
      redirect: "manual",
    });
    assert.equal(redirectResponse.status, 302);
    assert.equal(redirectResponse.headers.get("location"), "/new-page");
    const destinationResponse = await fetch(`${baseUrl}/new-page`);
    assert.equal(destinationResponse.status, 200);

    const timeResponse = await fetch(`${baseUrl}/api/time`);
    assert.equal(timeResponse.status, 200);
    assert.ok(Number.isFinite(Date.parse((await timeResponse.json()).currentTime)));

    const missingResponse = await fetch(`${baseUrl}/unknown-route`);
    assert.equal(missingResponse.status, 404);
    assert.deepEqual(await missingResponse.json(), { error: "Route not found" });
  });

  await t.test("lists and filters posts", async () => {
    const response = await fetch(`${baseUrl}/api/posts?author=amina&search=welcome`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.total, 1);
    assert.equal(data.posts[0].author, "amina");

    const newestResponse = await fetch(`${baseUrl}/api/posts?sort=newest`);
    const newest = await newestResponse.json();
    assert.equal(newestResponse.status, 200);
    assert.equal(newest.posts[0].author, "brian");
    assert.ok(newest.posts.every((post) => post.createdAt));

    const oldestResponse = await fetch(`${baseUrl}/api/posts?sort=newest&order=asc`);
    const oldest = await oldestResponse.json();
    assert.equal(oldestResponse.status, 200);
    assert.equal(oldest.posts[0].author, "amina");

    const originalLikes = posts.map((post) => post.likes);
    try {
      posts[0].likes = 10;
      posts[1].likes = 20;

      const popularDescResponse = await fetch(
        `${baseUrl}/api/posts?sort=popular&order=desc`
      );
      const popularDesc = await popularDescResponse.json();
      assert.equal(popularDescResponse.status, 200);
      assert.equal(popularDesc.posts[0].author, "brian");

      const popularAscResponse = await fetch(
        `${baseUrl}/api/posts?sort=popular&order=asc`
      );
      const popularAsc = await popularAscResponse.json();
      assert.equal(popularAscResponse.status, 200);
      assert.equal(popularAsc.posts[0].author, "amina");
    } finally {
      posts.forEach((post, index) => {
        post.likes = originalLikes[index];
      });
    }
  });

  let postId;

  await t.test("creates, reads, updates, and deletes a post", async () => {
    const createResponse = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Test post",
        content: "Created by the API test.",
        author: "tester",
      }),
    });
    const created = await createResponse.json();
    postId = created.id;

    assert.equal(createResponse.status, 201);
    assert.ok(postId);
    assert.ok(created.createdAt);

    const readResponse = await fetch(`${baseUrl}/api/posts/${postId}`);
    assert.equal(readResponse.status, 200);
    assert.equal((await readResponse.json()).title, "Test post");

    const updateResponse = await fetch(`${baseUrl}/api/posts/${postId}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Updated post",
        content: "Updated by the API test.",
        author: "tester",
      }),
    });
    assert.equal(updateResponse.status, 200);
    const updated = await updateResponse.json();
    assert.equal(updated.title, "Updated post");
    assert.ok(updated.updatedAt);

    const commentResponse = await fetch(
      `${baseUrl}/api/posts/${postId}/comments`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          author: "tester",
          content: "This comment should be removed with its post.",
        }),
      }
    );
    const comment = await commentResponse.json();
    assert.equal(commentResponse.status, 201);

    const deleteResponse = await fetch(`${baseUrl}/api/posts/${postId}`, {
      method: "DELETE",
    });
    assert.equal(deleteResponse.status, 200);
    assert.equal(comments.some((item) => item.postId === postId), false);

    const missingResponse = await fetch(`${baseUrl}/api/posts/${postId}`);
    assert.equal(missingResponse.status, 404);
  });

  await t.test("validates users and supports post comments", async () => {
    const invalidUserResponse = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Test User", email: "not-an-email" }),
    });
    assert.equal(invalidUserResponse.status, 400);

    const userResponse = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Test User", email: "test@example.com" }),
    });
    assert.equal(userResponse.status, 201);

    const commentResponse = await fetch(`${baseUrl}/api/posts/1/comments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ author: "tester", content: "A test comment." }),
    });
    const comment = await commentResponse.json();
    assert.equal(commentResponse.status, 201);

    const commentsResponse = await fetch(`${baseUrl}/api/posts/1/comments`);
    assert.equal(commentsResponse.status, 200);
    assert.equal((await commentsResponse.json()).length, 1);

    const deleteCommentResponse = await fetch(
      `${baseUrl}/api/posts/1/comments/${comment.id}`,
      { method: "DELETE" }
    );
    assert.equal(deleteCommentResponse.status, 200);
  });

  await t.test("returns 400 for malformed JSON", async () => {
    const response = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });

    assert.equal(response.status, 400);
    assert.equal(typeof (await response.json()).error, "string");
  });
});
