import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({ path: resolve(process.cwd(), ".env") });

const { app } = await import("../dist/app.js");
let server;
let baseUrl;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server?.listening) await new Promise((resolveClose, reject) => server.close((error) => error ? reject(error) : resolveClose()));
});

test("health endpoint responds with the API service status", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.service, "buildemics-api");
  assert.ok(Number.isFinite(Date.parse(body.timestamp)));
});

test("student profile endpoints reject requests without a bearer token", async () => {
  const response = await fetch(`${baseUrl}/me/profile`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: { message: "A bearer token is required." } });
});

test("admin endpoints reject requests without a bearer token", async () => {
  const response = await fetch(`${baseUrl}/admin/students`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: { message: "A bearer token is required." } });
});

test("unknown API routes return the standard JSON 404 response", async () => {
  const response = await fetch(`${baseUrl}/not-a-route`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: { message: "Route not found." } });
});
