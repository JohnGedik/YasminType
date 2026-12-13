import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeAnalyticsUrl } from "./analytics.ts";

test("analytics keeps language paths without sending auth codes or URL fragments", () => {
  assert.equal(sanitizeAnalyticsUrl("https://yasmin-type.app/az?code=private-code#access_token=private-token"), "https://yasmin-type.app/az");
  assert.equal(sanitizeAnalyticsUrl("https://yasmin-type.app/?error_description=private"), "https://yasmin-type.app/");
});
