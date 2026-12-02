import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequestId } from "../shared/lib/request-id.ts";

test("request IDs are unique UUIDs without relying on secure-context randomUUID", () => {
  const ids = Array.from({ length: 100 }, createRequestId);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
