const assert = require("node:assert/strict");

process.env.JWT_SECRET ||= "test-only-communityhub-secret-for-tests";
const { after, before, beforeEach, test } = require("node:test");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const seedDatabase = require("../src/models/seed");
const Post = require("../src/models/Post");
const Comment = require("../src/models/Comment");
const User = require("../src/models/User");
const { Counter } = require("../src/models/Counter");

let mongoServer;
let server;
let baseUrl;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await seedDatabase();

  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
  await Post.deleteMany({ id: { $gt: 2 } });
  await User.deleteMany({ id: { $gt: 2 } });
  await Comment.deleteMany({});
  await Post.updateMany({}, { $set: { likes: 0 } });
  await seedDatabase();
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test("CommunityHub API supports posts, users, comments, and validation", async (t) => {
  const registerUser = async (username, email) => {
    const response = await fetch(baseUrl + "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, email, password: "communityhub-test-password" }),
    });
    assert.equal(response.status, 201);
    return response.json();
  };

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

  await t.test("writes and reads a temporary MongoDB record", async () => {
    const response = await fetch(`${baseUrl}/api/database-test`, {
      method: "POST",
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.status, "OK");
    assert.equal(result.message, "MongoDB write and read succeeded");
    assert.ok(result.record.id);
    assert.ok(Number.isFinite(Date.parse(result.record.createdAt)));
    assert.equal(
      await mongoose.connection.collection("databasechecks").countDocuments(),
      0
    );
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

    await Post.updateOne({ id: 1 }, { $set: { likes: 10 } });
    await Post.updateOne({ id: 2 }, { $set: { likes: 20 } });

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
  });

  await t.test("creates, reads, updates, and deletes an owned post", async () => {
    const member = await registerUser("post_owner", "post.owner@example.com");
    const headers = {
      "content-type": "application/json",
      authorization: "Bearer " + member.token,
    };
    const createResponse = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: "Test post",
        content: "Created by the API test.",
        author: "spoofed-author",
      }),
    });
    const created = await createResponse.json();
    const postId = created.id;

    assert.equal(createResponse.status, 201);
    assert.ok(postId);
    assert.equal(created.author, "post_owner");
    assert.equal(created.authorId, undefined);
    assert.ok(created.createdAt);

    const readResponse = await fetch(`${baseUrl}/api/posts/${postId}`);
    assert.equal(readResponse.status, 200);
    assert.equal((await readResponse.json()).title, "Test post");
    assert.equal((await Post.findOne({ id: postId })).title, "Test post");

    const updateResponse = await fetch(`${baseUrl}/api/posts/${postId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        title: "Updated post",
        content: "Updated by the API test.",
        author: "forged-author",
      }),
    });
    assert.equal(updateResponse.status, 200);
    const updated = await updateResponse.json();
    assert.equal(updated.title, "Updated post");
    assert.equal(updated.author, "post_owner");
    assert.ok(updated.updatedAt);
    assert.equal((await Post.findOne({ id: postId })).content, "Updated by the API test.");

    const commentResponse = await fetch(
      `${baseUrl}/api/posts/${postId}/comments`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          author: "spoofed-commenter",
          content: "This comment should be removed with its post.",
        }),
      }
    );
    const comment = await commentResponse.json();
    assert.equal(commentResponse.status, 201);
    assert.equal(comment.author, "post_owner");
    assert.equal(comment.authorId, undefined);

    const deleteResponse = await fetch(`${baseUrl}/api/posts/${postId}`, {
      method: "DELETE",
      headers: { authorization: headers.authorization },
    });
    assert.equal(deleteResponse.status, 200);
    assert.equal(await Comment.countDocuments({ postId }), 0);

    const missingResponse = await fetch(`${baseUrl}/api/posts/${postId}`);
    assert.equal(missingResponse.status, 404);
  });

  await t.test("validates users and supports authenticated comments", async () => {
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

    const member = await registerUser("commenter", "commenter@example.com");
    const authorization = "Bearer " + member.token;
    const commentResponse = await fetch(`${baseUrl}/api/posts/1/comments`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization },
      body: JSON.stringify({ author: "spoofed", content: "A test comment." }),
    });
    const comment = await commentResponse.json();
    assert.equal(commentResponse.status, 201);
    assert.equal(comment.author, "commenter");

    const commentsResponse = await fetch(`${baseUrl}/api/posts/1/comments`);
    assert.equal(commentsResponse.status, 200);
    assert.equal((await commentsResponse.json()).length, 1);

    const deleteCommentResponse = await fetch(
      `${baseUrl}/api/posts/1/comments/${comment.id}`,
      { method: "DELETE", headers: { authorization } }
    );
    assert.equal(deleteCommentResponse.status, 200);
  });

  await t.test("rejects duplicate emails and malformed numeric IDs", async () => {
    const firstResponse = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Unique User", email: "unique@example.com" }),
    });
    assert.equal(firstResponse.status, 201);

    const duplicateResponse = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Duplicate User", email: "UNIQUE@example.com" }),
    });
    assert.equal(duplicateResponse.status, 400);
    assert.deepEqual(await duplicateResponse.json(), {
      error: "Email address is already registered",
    });

    const postResponse = await fetch(`${baseUrl}/api/posts/not-a-number`);
    assert.equal(postResponse.status, 404);
    assert.deepEqual(await postResponse.json(), { error: "Post not found" });

    const userResponse = await fetch(`${baseUrl}/api/users/not-a-number`);
    assert.equal(userResponse.status, 404);
    assert.deepEqual(await userResponse.json(), { error: "User not found" });

    const commentPostResponse = await fetch(`${baseUrl}/api/posts/not-a-number/comments`);
    assert.equal(commentPostResponse.status, 404);
    assert.deepEqual(await commentPostResponse.json(), { error: "Post not found" });

    const commentIdResponse = await fetch(`${baseUrl}/api/posts/1/comments/not-a-number`, {
      method: "DELETE",
    });
    assert.equal(commentIdResponse.status, 404);
    assert.deepEqual(await commentIdResponse.json(), { error: "Comment not found" });
  });

  await t.test("allocates unique comment and post IDs for authenticated writes", async () => {
    const member = await registerUser("counter_member", "counter.member@example.com");
    const headers = {
      "content-type": "application/json",
      authorization: "Bearer " + member.token,
    };
    const postOneResponse = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers,
      body: JSON.stringify({ title: "Counter one", content: "First post" }),
    });
    const postTwoResponse = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers,
      body: JSON.stringify({ title: "Counter two", content: "Second post" }),
    });

    const postOne = await postOneResponse.json();
    const postTwo = await postTwoResponse.json();
    assert.equal(postOneResponse.status, 201);
    assert.equal(postTwoResponse.status, 201);
    assert.notEqual(postOne.id, postTwo.id);

    const commentOneResponse = await fetch(`${baseUrl}/api/posts/1/comments`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content: "First comment" }),
    });
    const commentTwoResponse = await fetch(`${baseUrl}/api/posts/1/comments`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content: "Second comment" }),
    });

    const commentOne = await commentOneResponse.json();
    const commentTwo = await commentTwoResponse.json();
    assert.equal(commentOneResponse.status, 201);
    assert.equal(commentTwoResponse.status, 201);
    assert.notEqual(commentOne.id, commentTwo.id);
    assert.equal(await Comment.countDocuments({ id: { $in: [commentOne.id, commentTwo.id] } }), 2);

    const postCounter = await Counter.findOne({ name: "post" });
    const commentCounter = await Counter.findOne({ name: "comment" });
    assert.ok(postCounter.value >= postTwo.id);
    assert.ok(commentCounter.value >= commentTwo.id);
  });

  await t.test("requires authentication and enforces post and comment ownership", async () => {
    const owner = await registerUser("resource_owner", "resource.owner@example.com");
    const other = await registerUser("other_member", "other.member@example.com");
    const ownerHeaders = {
      "content-type": "application/json",
      authorization: "Bearer " + owner.token,
    };
    const otherHeaders = {
      "content-type": "application/json",
      authorization: "Bearer " + other.token,
    };

    const unauthenticatedPost = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "No auth", content: "Should fail" }),
    });
    assert.equal(unauthenticatedPost.status, 401);

    const createdPostResponse = await fetch(`${baseUrl}/api/posts`, {
      method: "POST",
      headers: ownerHeaders,
      body: JSON.stringify({ title: "Owner post", content: "Owned by first member" }),
    });
    const createdPost = await createdPostResponse.json();
    assert.equal(createdPostResponse.status, 201);

    const otherUpdate = await fetch(`${baseUrl}/api/posts/${createdPost.id}`, {
      method: "PUT",
      headers: otherHeaders,
      body: JSON.stringify({ title: "Hijacked", content: "Not allowed" }),
    });
    assert.equal(otherUpdate.status, 404);

    const otherDelete = await fetch(`${baseUrl}/api/posts/${createdPost.id}`, {
      method: "DELETE",
      headers: { authorization: otherHeaders.authorization },
    });
    assert.equal(otherDelete.status, 404);
    assert.ok(await Post.findOne({ id: createdPost.id }));

    const ownerCommentResponse = await fetch(
      `${baseUrl}/api/posts/${createdPost.id}/comments`,
      {
        method: "POST",
        headers: ownerHeaders,
        body: JSON.stringify({ content: "Owner's comment" }),
      }
    );
    const ownerComment = await ownerCommentResponse.json();
    assert.equal(ownerCommentResponse.status, 201);

    const otherCommentDelete = await fetch(
      `${baseUrl}/api/posts/${createdPost.id}/comments/${ownerComment.id}`,
      { method: "DELETE", headers: { authorization: otherHeaders.authorization } }
    );
    assert.equal(otherCommentDelete.status, 404);
    assert.ok(await Comment.findOne({ id: ownerComment.id }));

    const ownerCommentDelete = await fetch(
      `${baseUrl}/api/posts/${createdPost.id}/comments/${ownerComment.id}`,
      { method: "DELETE", headers: { authorization: ownerHeaders.authorization } }
    );
    assert.equal(ownerCommentDelete.status, 200);

    const unauthenticatedComment = await fetch(
      `${baseUrl}/api/posts/${createdPost.id}/comments`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: "No token" }),
      }
    );
    assert.equal(unauthenticatedComment.status, 401);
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
  await t.test("registers users, hashes passwords, and authenticates JWTs", async () => {
    const username = "evans_auth_test";
    const email = "evans.auth.test@example.com";
    const password = "communityhub-pass-123";

    const invalidRegistration = await fetch(baseUrl + "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "ev", email: "bad-email", password: "123" }),
    });
    assert.equal(invalidRegistration.status, 400);

    const registerResponse = await fetch(baseUrl + "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    const registration = await registerResponse.json();

    assert.equal(registerResponse.status, 201);
    assert.equal(registration.user.username, username);
    assert.equal(registration.user.email, email);
    assert.equal(registration.user.password, undefined);
    assert.ok(registration.token);

    const storedUser = await User.findOne({ email }).select("+password");
    assert.ok(storedUser);
    assert.notEqual(storedUser.password, password);
    assert.equal(await storedUser.comparePassword(password), true);
    assert.equal(
      jwt.verify(registration.token, process.env.JWT_SECRET).id,
      storedUser._id.toString()
    );

    const missingTokenResponse = await fetch(baseUrl + "/api/auth/me");
    assert.equal(missingTokenResponse.status, 401);

    const meResponse = await fetch(baseUrl + "/api/auth/me", {
      headers: { authorization: "Bearer " + registration.token },
    });
    const currentUser = await meResponse.json();
    assert.equal(meResponse.status, 200);
    assert.equal(currentUser.username, username);
    assert.equal(currentUser.password, undefined);

    const loginResponse = await fetch(baseUrl + "/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const login = await loginResponse.json();
    assert.equal(loginResponse.status, 200);
    assert.ok(login.token);

    const invalidLoginResponse = await fetch(baseUrl + "/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password: "incorrect-pass" }),
    });
    assert.equal(invalidLoginResponse.status, 401);
    assert.deepEqual(await invalidLoginResponse.json(), {
      error: "Invalid credentials",
    });

    const duplicateResponse = await fetch(baseUrl + "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    assert.equal(duplicateResponse.status, 400);

    const invalidTokenResponse = await fetch(baseUrl + "/api/auth/me", {
      headers: { authorization: "Bearer not-a-valid-token" },
    });
    assert.equal(invalidTokenResponse.status, 401);
  });

  await t.test("allows users to read and update only their own profile", async () => {
    const register = async (username, email) => {
      const response = await fetch(baseUrl + "/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, email, password: "profile-test-password" }),
      });
      assert.equal(response.status, 201);
      return response.json();
    };

    const first = await register("profile_owner", "profile.owner@example.com");
    const second = await register("another_member", "another.member@example.com");

    const unauthenticatedResponse = await fetch(baseUrl + "/api/users/me");
    assert.equal(unauthenticatedResponse.status, 401);

    const profileResponse = await fetch(baseUrl + "/api/users/me", {
      headers: { authorization: "Bearer " + first.token },
    });
    const profile = await profileResponse.json();
    assert.equal(profileResponse.status, 200);
    assert.equal(profile.username, "profile_owner");
    assert.equal(profile.email, "profile.owner@example.com");
    assert.equal(profile.password, undefined);

    const updateResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + first.token,
      },
      body: JSON.stringify({ name: "Updated Profile Name", username: "updated_member" }),
    });
    const updated = await updateResponse.json();
    assert.equal(updateResponse.status, 200);
    assert.equal(updated.user.name, "Updated Profile Name");
    assert.equal(updated.user.username, "updated_member");

    const storedUser = await User.findOne({ email: "profile.owner@example.com" });
    assert.equal(storedUser.name, "Updated Profile Name");
    assert.equal(storedUser.username, "updated_member");

    const duplicateUsernameResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + first.token,
      },
      body: JSON.stringify({ username: "another_member" }),
    });
    assert.equal(duplicateUsernameResponse.status, 409);

    const invalidUsernameResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + first.token,
      },
      body: JSON.stringify({ username: "ab" }),
    });
    assert.equal(invalidUsernameResponse.status, 400);

    const protectedFieldsResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + first.token,
      },
      body: JSON.stringify({ role: "admin", email: "changed@example.com" }),
    });
    assert.equal(protectedFieldsResponse.status, 400);

    const secondProfileResponse = await fetch(baseUrl + "/api/users/me", {
      headers: { authorization: "Bearer " + second.token },
    });
    const secondProfile = await secondProfileResponse.json();
    assert.equal(secondProfileResponse.status, 200);
    assert.equal(secondProfile.username, "another_member");
    assert.equal(secondProfile.email, "another.member@example.com");
  });

  await t.test("supports the required PUT profile update method", async () => {
    const registerResponse = await fetch(baseUrl + "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: "put_profile_user",
        email: "put.profile@example.com",
        password: "profile-test-password",
      }),
    });
    const registration = await registerResponse.json();
    assert.equal(registerResponse.status, 201);

    const unauthorizedResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Should Not Update" }),
    });
    assert.equal(unauthorizedResponse.status, 401);

    const updateResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + registration.token,
      },
      body: JSON.stringify({ name: "Updated Through PUT" }),
    });
    const updated = await updateResponse.json();
    assert.equal(updateResponse.status, 200);
    assert.equal(updated.user.name, "Updated Through PUT");
  });

  await t.test("returns posts belonging to the requested user", async () => {
    const register = async (username, email) => {
      const response = await fetch(baseUrl + "/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, email, password: "profile-test-password" }),
      });
      assert.equal(response.status, 201);
      return response.json();
    };

    const owner = await register("posts_owner", "posts.owner@example.com");
    const other = await register("posts_other", "posts.other@example.com");

    const createPost = async (member, title) => {
      const response = await fetch(baseUrl + "/api/posts", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + member.token,
        },
        body: JSON.stringify({
          title,
          content: "Profile post content",
          author: "spoofed-author",
        }),
      });
      assert.equal(response.status, 201);
    };

    await createPost(owner, "Username-authored post");
    await createPost(owner, "Second owner post");
    await createPost(other, "Other member post");

    const renameResponse = await fetch(baseUrl + "/api/users/me", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + owner.token,
      },
      body: JSON.stringify({ username: "renamed_posts_owner" }),
    });
    assert.equal(renameResponse.status, 200);

    const response = await fetch(baseUrl + "/api/users/" + owner.user.id + "/posts");
    const posts = await response.json();
    assert.equal(response.status, 200);
    assert.equal(posts.length, 2);
    assert.ok(posts.every((post) => post.author === owner.user.username));

    const missingUserResponse = await fetch(baseUrl + "/api/users/999999/posts");
    assert.equal(missingUserResponse.status, 404);

    const malformedIdResponse = await fetch(baseUrl + "/api/users/not-a-number/posts");
    assert.equal(malformedIdResponse.status, 404);
  });

});
