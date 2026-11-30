const assert = require("node:assert/strict");
const { test } = require("node:test");
const errorHandler = require("../src/middleware/errorHandler");

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test("error handler returns a valid client error status and message", () => {
  const response = createResponse();
  const originalError = console.error;
  const logged = [];

  console.error = (message) => logged.push(message);

  try {
    errorHandler(
      { status: 422, message: "Invalid post data", stack: "test stack" },
      {},
      response,
      () => {}
    );

    assert.equal(response.statusCode, 422);
    assert.deepEqual(response.body, { error: "Invalid post data" });
    assert.deepEqual(logged, ["test stack"]);
  } finally {
    console.error = originalError;
  }
});

test("error handler falls back to 500 for an invalid status code", () => {
  const response = createResponse();
  const originalError = console.error;

  console.error = () => {};

  try {
    errorHandler(
      { statusCode: 700, message: "Unexpected failure" },
      {},
      response,
      () => {}
    );

    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: "Unexpected failure" });
  } finally {
    console.error = originalError;
  }
});

test("error handler uses a safe fallback message when none is provided", () => {
  const response = createResponse();
  const originalError = console.error;

  console.error = () => {};

  try {
    errorHandler({}, {}, response, () => {});

    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { error: "Internal Server Error" });
  } finally {
    console.error = originalError;
  }
});
