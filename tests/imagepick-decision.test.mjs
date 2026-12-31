import assert from "node:assert/strict";
import test from "node:test";
import { decideRevision } from "../src/lib/imagepick-decision.mjs";

test("同一条 V2 意见交给最新稿时只能预演错版，不能当成可执行交接", () => {
  const wrong = decideRevision("latest", false);
  assert.equal(wrong.status, "wrong-version");
  assert.equal(wrong.preview, "blue");
  assert.match(wrong.proof.href, /handoff-flow\.test\.mjs#L119-L135$/u);
  const matched = decideRevision("receipt", false);
  assert.equal(matched.status, "ready");
  assert.equal(matched.preview, "gold");
  assert.match(matched.proof.href, /handoff\.mjs#L3-L31$/u);
});

test("同名换图后回执失效，不显示旧结果；重新还原场景才能再次交接", () => {
  const blocked = decideRevision("receipt", true);
  assert.equal(blocked.status, "stale");
  assert.equal(blocked.preview, null);
  assert.match(blocked.proof.href, /handoff-flow\.test\.mjs#L138-L157$/u);
  assert.equal(decideRevision("latest", true).status, "wrong-version");
  assert.equal(decideRevision("receipt", false).status, "ready");
});

test("等待确认不生成结果，确认目标后仍要核对文件", () => {
  for (const changed of [true, false]) {
    const waiting = decideRevision("ask", changed);
    assert.equal(waiting.status, "waiting");
    assert.equal(waiting.preview, null);
    assert.equal(decideRevision("confirmed", changed).status, changed ? "stale" : "ready");
  }
});
