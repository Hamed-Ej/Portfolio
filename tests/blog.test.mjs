import assert from "node:assert/strict";
import test from "node:test";
import { fetchPost, fetchPosts } from "../src/lib/blog.ts";

test("only a missing post returns null", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  assert.equal(await fetchPost("missing"), null);
  request.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(fetchPost("existing"), /503/);
  await assert.rejects(fetchPosts(1), /503/);
  request.mock.mockImplementation(async () => { throw new Error("offline"); });
  await assert.rejects(fetchPost("existing"), /offline/);
  await assert.rejects(fetchPosts(1), /offline/);
});

test("pagination keeps the extra post for the next page and stops on a full final page", async (t) => {
  const rows = Array.from({ length: 100 }, (_, id) => ({ id }));
  t.mock.method(globalThis, "fetch", async (url) => {
    const params = new URL(url).searchParams;
    const offset = Number(params.get("offset"));
    return Response.json(rows.slice(offset, offset + Number(params.get("limit"))));
  });
  const first = await fetchPosts(1);
  const second = await fetchPosts(2);
  assert.equal(first.hasNext, true);
  assert.equal(second.hasNext, false);
  assert.deepEqual([...first.posts, ...second.posts], rows);
  assert.deepEqual(await fetchPosts(3), { posts: [], hasNext: false });
});
