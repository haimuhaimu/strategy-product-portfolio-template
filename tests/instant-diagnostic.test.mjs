import assert from "node:assert/strict";
import test from "node:test";

import {
  beginRevision,
  checkRevision as check,
  createExperienceDraft,
  diagnoseExperienceText,
  MIN_EXPERIENCE_LENGTH,
} from "../src/lib/instant-diagnostic.mjs";
import { createSafeDiagnosticShareModel, isValidSafeDiagnosticShareModel } from "../src/lib/diagnostic-share.mjs";

const intro = "我负责新手引导优化，梳理了首次使用时遇到的主要问题。";

test("五维齐全时转入披露确认；不可压过隐私或空泛表述追问", () => {
  const complete = intro + "访谈新用户后，团队上线分步引导，交付原型。";
  const sample = check(complete).current.model;
  assert.equal(sample.totalScore, 5);
  assert.match(sample.priorityQuestion, /确认公开边界/u);
  assert.equal(isValidSafeDiagnosticShareModel(sample), true);
  assert.match(check(complete + " a@example.com").current.model.priorityQuestion, /隐私/u);
  assert.match(check(complete + "深度参与").current.model.priorityQuestion, /空泛/u);
});

test("一编辑就撤下旧报告，短稿失败不推进基线，补好后仍能对照", () => {
  const first = check(intro);
  assert.equal(first.comparison, null);
  const editing = beginRevision(first);
  assert.equal(editing.current, null);
  assert.equal(editing.previous.totalScore, 1);
  const invalid = check("短稿", editing.previous);
  assert.equal(invalid.current, null);
  assert.equal(invalid.previous.totalScore, 1);
  const next = check(intro + "做了访谈。", invalid.previous);
  assert.equal(next.current.report.totalScore, 2);
  assert.deepEqual(next.comparison.added, ["方法证据"]);
  assert.deepEqual(next.comparison.removed, []);
});

test("相邻两稿同分时仍显示新增与不再识别的维度，复测不把本次当上次", () => {
  const first = check(intro);
  const second = check(intro + "做了访谈。", beginRevision(first).previous);
  const third = check(intro + "制作了原型。", beginRevision(second).previous);
  assert.equal(third.previous.totalScore, 2);
  assert.equal(third.current.report.totalScore, 2);
  assert.deepEqual(third.comparison.added, ["资产证据"]);
  assert.deepEqual(third.comparison.removed, ["方法证据"]);
  assert.deepEqual(check(intro + "制作了原型。", third.previous).comparison, third.comparison);
});

test("只保留脱敏基线，风险按类别比较，分享对象只对应当前稿", () => {
  const first = check(intro + " a@example.com b@example.com");
  const editing = beginRevision(first);
  assert.equal(isValidSafeDiagnosticShareModel(editing.previous), true);
  assert.doesNotMatch(JSON.stringify(editing), /example\.com|新手引导|邮箱/u);
  const next = check(intro, editing.previous);
  assert.equal(next.comparison.privacyChange, -1);
  assert.deepEqual(next.comparison.added, []);
  assert.deepEqual(next.comparison.removed, []);
  assert.deepEqual(createSafeDiagnosticShareModel(next.current.report), createSafeDiagnosticShareModel(diagnoseExperienceText(intro).report));
  assert.equal(next.current.safeSummary, diagnoseExperienceText(intro).safeSummary);
});

test("短文本不会触发误导性诊断", () => {
  const result = diagnoseExperienceText("负责增长项目");

  assert.equal(result.ok, false);
  assert.match(result.message, new RegExp(String(MIN_EXPERIENCE_LENGTH), "u"));
});

test("单段经历被映射为审计器可读的最小项目", () => {
  const text = "我负责作者增长策略，完成了分层分析与复盘。";
  const draft = createExperienceDraft(text);

  assert.equal(draft.projects.length, 1);
  assert.equal(draft.projects[0].diagnosticText, text);
  assert.equal(Object.values(draft.projects[0]).filter((value) => value === text).length, 1);
});

test("完整经历返回五维结果与不含原文的安全摘要", () => {
  const privateMarker = "private.person@example.com";
  const result = diagnoseExperienceText(
    `我负责新作者增长策略，抽取样本做对照实验，并按漏斗复盘数据。30 天周期内，完成率相比基线明显提升（具体数据已脱敏），交付策略规则、复盘看板和 SOP。我负责规则设计，业务结果属于团队，长期留存尚未验证。联系信息 ${privateMarker}`,
  );

  assert.equal(result.ok, true);
  assert.ok("report" in result);
  assert.equal(result.report.totalScore, 5);
  assert.equal(Object.keys(result.report.dimensionScores).length, 5);
  assert.ok(result.report.privacyRisks.length >= 1);
  assert.equal(result.report.privacyRisks.find((risk) => risk.category === "邮箱")?.count, 1);
  assert.match(result.safeSummary, /不含原始填写内容/u);
  assert.doesNotMatch(result.safeSummary, new RegExp(privateMarker.replace(".", "\\."), "u"));
});
