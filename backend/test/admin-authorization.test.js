const assert = require("node:assert/strict");

process.env.JWT_SECRET ||= "test-only-communityhub-admin-secret";
const { after, before, test } = require("node:test");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const seedDatabase = require("../src/models/seed");
const User = require("../src/models/User");
const Post = require("../src/models/Post");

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

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test("post editing allows owners and admins but not other members", async () => {
  const register = async (username, email) => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username,
        email,
        password: "communityhub-test-password",
      }),
    });

    assert.equal(response.status, 201);
    return response.json();
  };

  const owner = await register("post_owner", "post.owner@example.com");
  const member = await register("regular_member", "regular.member@example.com");
  const admin = await register("site_admin", "site.admin@example.com");

  // Admin privileges are assigned by trusted account administration, not registration input.
  await User.updateOne({ email: admin.user.email }, { $set: { role: "admin" } });

  const headersFor = (token) => ({
    "content-type": "application/json",
    authorization: `Bearer ${token}`,
  });

  const createResponse = await fetch(`${baseUrl}/api/posts`, {
    method: "POST",
    headers: headersFor(owner.token),
    body: JSON.stringify({
      title: "Original title",
      content: "Original content",
    }),
  });
  const created = await createResponse.json();
  assert.equal(createResponse.status, 201);

  const missingTokenResponse = await fetch(`${baseUrl}/api/posts/${created.id}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Unauthenticated", content: "Not allowed" }),
  });
  assert.equal(missingTokenResponse.status, 401);

  const memberUpdateResponse = await fetch(`${baseUrl}/api/posts/${created.id}`, {
    method: "PUT",
    headers: headersFor(member.token),
    body: JSON.stringify({ title: "Unauthorized edit", content: "Must not persist" }),
  });
  assert.equal(memberUpdateResponse.status, 404);
  assert.equal((await Post.findOne({ id: created.id })).title, "Original title");

  const ownerUpdateResponse = await fetch(`${baseUrl}/api/posts/${created.id}`, {
    method: "PUT",
    headers: headersFor(owner.token),
    body: JSON.stringify({ title: "Owner edit", content: "Owner may edit" }),
  });
  assert.equal(ownerUpdateResponse.status, 200);
  assert.equal((await ownerUpdateResponse.json()).title, "Owner edit");

  const adminUpdateResponse = await fetch(`${baseUrl}/api/posts/${created.id}`, {
    method: "PUT",
    headers: headersFor(admin.token),
    body: JSON.stringify({ title: "Admin edit", content: "Admin may edit any post" }),
  });
  assert.equal(adminUpdateResponse.status, 200);
  assert.equal((await adminUpdateResponse.json()).title, "Admin edit");
  assert.equal((await Post.findOne({ id: created.id })).content, "Admin may edit any post");

  // Seeded legacy posts have no authorId; admins can still moderate their content.
  const legacyUpdateResponse = await fetch(`${baseUrl}/api/posts/1`, {
    method: "PUT",
    headers: headersFor(admin.token),
    body: JSON.stringify({ title: "Admin updated legacy post", content: "Legacy content moderated" }),
  });
  assert.equal(legacyUpdateResponse.status, 200);
  assert.equal((await legacyUpdateResponse.json()).title, "Admin updated legacy post");

  const adminDeleteResponse = await fetch(`${baseUrl}/api/posts/${created.id}`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${admin.token}` },
  });
  assert.equal(adminDeleteResponse.status, 404);
  assert.ok(await Post.findOne({ id: created.id }));
});
