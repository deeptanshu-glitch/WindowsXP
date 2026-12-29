import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";

test("health endpoint reports backend availability", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.equal(response.body.service, "winxp-reborn-backend");
});

test("unknown routes use centralized 404 response", async () => {
  const response = await request(app).get("/api/route-that-does-not-exist");
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.match(response.body.message, /Route not found/i);
});

test("file API rejects unauthenticated requests", async () => {
  const response = await request(app).get("/api/files");
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});
