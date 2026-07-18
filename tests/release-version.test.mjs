import test from "node:test";
import assert from "node:assert/strict";
import { classifyCommit, detectReleaseType } from "../scripts/post-merge-version.js";

test("release branch names map to semantic release types", () => {
  assert.equal(detectReleaseType("feat/viewer", "", []), "minor");
  assert.equal(detectReleaseType("fix/loader", "", []), "patch");
  assert.equal(detectReleaseType("breaking/api", "", []), "major");
});

test("commit subjects classify changelog sections", () => {
  assert.equal(classifyCommit("feat: 增加导出"), "新增");
  assert.equal(classifyCommit("fix: 修复读取"), "修复");
  assert.equal(classifyCommit("docs: 更新说明"), "文档");
});
