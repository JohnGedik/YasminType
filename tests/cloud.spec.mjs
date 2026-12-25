import { test, expect } from "@playwright/test";

test.skip(!process.env.PLAYWRIGHT_CLOUD_TEST, "Requires a build configured for the local Supabase mock.");

const headers = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "*",
  "content-type": "application/json",
};

function backupWithSessions(count, includeNewLanguages = false) {
  const empty = {
    version: 1, unlockedLevel: 1, bestByLevel: {}, masteredLevels: [], recentLessons: [],
    completedSessions: 0, totalWpm: 0, currentStreak: 0, longestStreak: 0, lastPracticeDate: null,
  };
  return {
    app: "YasminType", version: 1,
    progress: { en: { ...empty, completedSessions: count }, tr: empty, az: empty, es: empty,
      ...(includeNewLanguages ? { id: { ...empty, completedSessions: 2 }, ms: { ...empty, completedSessions: 3 }, fil: { ...empty, completedSessions: 4 } } : {}) },
  };
}

async function restoreMockSession(page, expiresAt = Math.floor(Date.now() / 1000) + 3600) {
  await page.goto("/en");
  await page.evaluate((expiresAt) => {
    localStorage.setItem("yasmintype.welcome.v1", "seen");
    localStorage.setItem("sb-127-auth-token", JSON.stringify({
      access_token: "mock-access-token",
      refresh_token: "mock-refresh-token",
      expires_at: expiresAt,
      user: { id: "00000000-0000-0000-0000-000000000001", email: "tester@example.test" },
    }));
  }, expiresAt);
  await page.reload();
}

async function importMockBackup(page, count, includeNewLanguages = false) {
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator('input[type="file"]').setInputFiles({
    name: "progress.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backupWithSessions(count, includeNewLanguages))),
  });
}

test("email sign-in requests a link back to the current language page", async ({ context, page }) => {
  let requestBody;
  let redirectTo;
  await context.route("http://127.0.0.1:3150/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
    } else if (url.pathname === "/auth/v1/otp") {
      requestBody = request.postDataJSON();
      redirectTo = url.searchParams.get("redirect_to");
      await route.fulfill({ status: 200, headers, json: {} });
    } else {
      throw new Error(`Unexpected mock request: ${request.method()} ${url.pathname}`);
    }
  });
  await page.goto("/en");
  await page.getByRole("button", { name: "Let’s begin" }).click();
  await page.getByLabel("Email address").fill("tester@example.test");
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByText("Check your email for a sign-in link.")).toBeVisible();
  expect(requestBody.email).toBe("tester@example.test");
  expect(redirectTo).toBe("http://127.0.0.1:3148/en");
});

test("retries transient sync errors and propagates sign-out to another tab", async ({ context, page }) => {
  let reads = 0;
  let saves = 0;
  let account = null;
  await context.route("http://127.0.0.1:3150/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
    } else if (url.pathname === "/rest/v1/yasmintype_progress") {
      reads += 1;
      await route.fulfill(reads === 1
        ? { status: 503, headers, json: { message: "Temporary failure" } }
        : { status: 200, headers, json: account });
    } else if (url.pathname === "/rest/v1/rpc/save_yasmintype_progress") {
      saves += 1;
      if (saves === 1) {
        await route.fulfill({ status: 503, headers, json: { message: "Temporary failure" } });
      } else {
        const body = request.postDataJSON();
        expect(body.p_expected_revision).toBe(0);
        account = { revision: 1, progress: body.p_progress };
        await route.fulfill({ status: 200, headers, json: [{ revision: 1 }] });
      }
    } else if (url.pathname === "/auth/v1/logout") {
      await route.fulfill({ status: 204, headers });
    } else {
      throw new Error(`Unexpected mock request: ${request.method()} ${url.pathname}`);
    }
  });

  await restoreMockSession(page);
  await expect(page.getByText("Progress is up to date.")).toBeVisible();
  expect(reads).toBe(2);

  await importMockBackup(page, 1, true);
  await expect.poll(() => saves).toBe(2);
  await expect(page.getByText("Progress is up to date.")).toBeVisible();
  expect(account.progress.en.completedSessions).toBe(1);
  expect(account.progress.id.completedSessions).toBe(2);
  expect(account.progress.ms.completedSessions).toBe(3);
  expect(account.progress.fil.completedSessions).toBe(4);

  const other = await context.newPage();
  await other.goto("/en");
  await expect(other.getByText("Progress is up to date.")).toBeVisible();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(other.getByLabel("Email address")).toBeVisible();
});

test("a concurrent update requires an explicit choice before replacement", async ({ context, page }) => {
  let reads = 0;
  const revisions = [];
  const otherProgress = backupWithSessions(2).progress;
  await context.route("http://127.0.0.1:3150/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
    } else if (url.pathname === "/rest/v1/yasmintype_progress") {
      reads += 1;
      await route.fulfill({ status: 200, headers, json: reads === 1 ? null : { revision: 1, progress: otherProgress } });
    } else if (url.pathname === "/rest/v1/rpc/save_yasmintype_progress") {
      const body = request.postDataJSON();
      revisions.push(body.p_expected_revision);
      await route.fulfill({ status: 200, headers, json: revisions.length === 1 ? [] : [{ revision: 2 }] });
    } else {
      throw new Error(`Unexpected mock request: ${request.method()} ${url.pathname}`);
    }
  });
  await restoreMockSession(page);
  await expect(page.getByText("Progress is up to date.")).toBeVisible();
  await importMockBackup(page, 1);
  await expect(page.getByText("Choose which progress to keep before syncing.")).toBeVisible();
  await expect(page.getByText(/Account: 2 EN/)).toBeVisible();
  expect(revisions).toEqual([0]);
  await page.getByRole("button", { name: "Keep device progress" }).click();
  await expect(page.getByText("Progress is up to date.")).toBeVisible();
  expect(revisions).toEqual([0, 1]);
});

test("an expired session with a rejected refresh returns to sign-in", async ({ context, page }) => {
  await context.route("http://127.0.0.1:3150/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
    } else if (new URL(request.url()).pathname === "/auth/v1/token") {
      await route.fulfill({ status: 400, headers, json: { error: "invalid_grant", error_description: "Expired refresh token" } });
    } else {
      throw new Error(`Unexpected mock request: ${request.method()} ${request.url()}`);
    }
  });
  await restoreMockSession(page, Math.floor(Date.now() / 1000) - 60);
  await expect(page.getByLabel("Email address")).toBeVisible();
});

test("permanent sync errors remain visible until the user retries", async ({ context, page }) => {
  let reads = 0;
  await context.route("http://127.0.0.1:3150/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
    } else if (new URL(request.url()).pathname === "/rest/v1/yasmintype_progress") {
      reads += 1;
      await route.fulfill(reads === 1
        ? { status: 403, headers, json: { message: "Permission denied" } }
        : { status: 200, headers, json: null });
    } else {
      throw new Error(`Unexpected mock request: ${request.method()} ${request.url()}`);
    }
  });
  await restoreMockSession(page);
  await expect(page.getByText(/Sync failed or account data is invalid/)).toBeVisible();
  expect(reads).toBe(1);
  await page.getByRole("button", { name: "Retry sync" }).click();
  await expect(page.getByText("Progress is up to date.")).toBeVisible();
  expect(reads).toBe(2);
});
