import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app.js';

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET / returns 200', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
});

test('GET /health returns JSON status', async () => {
  const res = await fetch(`${baseUrl}/health`);
  const body = await res.json();
  assert.ok(res.status === 200 || res.status === 503);
  assert.equal(typeof body.status, 'string');
});

test('GET /admin/adminProfile requires auth', async () => {
  const res = await fetch(`${baseUrl}/admin/adminProfile`);
  assert.equal(res.status, 401);
});

test('GET /nonexistent returns 404', async () => {
  const res = await fetch(`${baseUrl}/nonexistent`);
  assert.equal(res.status, 404);
});
