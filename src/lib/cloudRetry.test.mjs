import test from "node:test";
import assert from "node:assert/strict";
import { retryTransientRequest } from "./cloudRetry.ts";

test("transient failures retry with bounded exponential delays", async () => {
  const results = [
    { status: 503, error: "unavailable" },
    { status: 0, error: "network" },
    { status: 200, error: null },
  ];
  const delays = [];
  const result = await retryTransientRequest(
    async () => results.shift(),
    () => true,
    async (delay) => { delays.push(delay); },
  );
  assert.equal(result.status, 200);
  assert.deepEqual(delays, [300, 600]);
});

test("permanent failures and exhausted retries remain visible", async () => {
  for (const status of [401, 403, 409]) {
    let attempts = 0;
    const result = await retryTransientRequest(async () => {
      attempts += 1;
      return { status, error: "failure" };
    }, () => true, async () => {});
    assert.equal(result.status, status);
    assert.equal(attempts, 1);
  }
  let attempts = 0;
  const result = await retryTransientRequest(async () => {
    attempts += 1;
    return { status: 503, error: "failure" };
  }, () => true, async () => {});
  assert.equal(result.status, 503);
  assert.equal(attempts, 3);
});

test("a stale account operation does not start another request", async () => {
  let current = true;
  let attempts = 0;
  const result = await retryTransientRequest(async () => {
    attempts += 1;
    return { status: 429, error: "rate limited" };
  }, () => current, async () => { current = false; });
  assert.equal(result.status, 429);
  assert.equal(attempts, 1);
});
