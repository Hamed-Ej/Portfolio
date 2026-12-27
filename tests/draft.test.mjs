import assert from "node:assert/strict";
import test from "node:test";
import { insertUploadedImage, isRecoverableDraft } from "../src/components/admin/draft.ts";

const image = "![cover](/uploads/cover.png)";
const selection = { value: "abc", start: 1, end: 2 };

test("a completed upload replaces the selection only if the text is unchanged", () => {
  assert.equal(insertUploadedImage("abc", selection, 3, image), `a${image}c`);
  assert.equal(insertUploadedImage("abcdef", selection, 4, image), `abcd${image}ef`);
  assert.equal(insertUploadedImage("abcdef", selection, 6, image), `abcdef${image}`);
});

test("switching to preview during upload preserves intervening edits", () => {
  assert.equal(insertUploadedImage("abcdef", selection, undefined, image), `abcdef\n\n${image}`);
});

test("draft recovery skips untouched or cleared posts and retains edits", () => {
  const post = { title: "Test", slug: "test", excerpt: "", content_md: "abc", status: "draft" };
  assert.equal(isRecoverableDraft({ ...post, cover_image: "", lang: "en" }, post), false);
  assert.equal(isRecoverableDraft({ ...post, title: "", slug: "", content_md: "" }, post), false);
  assert.equal(isRecoverableDraft({ ...post, content_md: "abcdef" }, post), true);
  assert.equal(isRecoverableDraft({ ...post, lang: "fa" }, post), true);
});
