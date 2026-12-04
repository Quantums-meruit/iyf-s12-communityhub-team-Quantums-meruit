const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");
const path = require("node:path");

test("production startup requires an explicit CLIENT_ORIGIN", () => {
  const result = spawnSync(
    process.execPath,
    ["-e", "require('./src/app')"],
    {
      cwd: path.resolve(__dirname, ".."),
      env: {
        ...process.env,
        NODE_ENV: "production",
        CLIENT_ORIGIN: "",
      },
      encoding: "utf8",
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /CLIENT_ORIGIN must be configured in production/);
});
