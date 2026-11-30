const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { test } = require("node:test");
const logger = require("../src/middleware/logger");

test("logger records request details and response time when the response finishes", () => {
  const response = new EventEmitter();
  response.statusCode = 201;

  const request = {
    method: "POST",
    originalUrl: "/api/posts",
  };

  const originalNow = Date.now;
  const originalLog = console.log;
  const timestamps = [1000, 1017];
  const messages = [];
  let nextCalled = false;

  Date.now = () => timestamps.shift();
  console.log = (message) => messages.push(message);

  try {
    logger(request, response, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(messages.length, 0);

    response.emit("finish");

    assert.equal(messages.length, 1);
    assert.match(
      messages[0],
      /^\d{4}-\d{2}-\d{2}T.*Z \| POST \/api\/posts \| 201 \| 17ms$/
    );
  } finally {
    Date.now = originalNow;
    console.log = originalLog;
  }
});
