import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import express from "express";
import request from "supertest";
import app from "../src/app.js";
import upload from "../src/middleware/multer.middleware.js";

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

test("uploads are streamed to disk instead of retained in memory", async () => {
  const userId = `upload-test-${randomUUID()}`;
  const userStorage = path.resolve("storage", userId);
  const uploadApp = express();
  uploadApp.use((req, res, next) => {
    req.user = { id: userId };
    next();
  });
  uploadApp.post("/upload", upload.array("files", 10), (req, res) => {
    res.json({
      filename: req.files[0].filename,
      path: req.files[0].path,
      hasBuffer: Buffer.isBuffer(req.files[0].buffer)
    });
  });

  try {
    const response = await request(uploadApp)
      .post("/upload")
      .attach("files", Buffer.from("streamed file contents"), "notes.txt");
    assert.equal(response.status, 200);
    assert.equal(response.body.hasBuffer, false);
    assert.equal(await fs.readFile(response.body.path, "utf8"), "streamed file contents");
  } finally {
    await fs.rm(userStorage, { recursive: true, force: true });
  }
});
