import { auditPortfolioDraft, createSafeDiagnosticSummary } from "./evidence-audit.mjs";
import { createSafeDiagnosticShareModel, SHARE_DIMENSIONS } from "./diagnostic-share.mjs";

export const MIN_EXPERIENCE_LENGTH = 20;

/** @typedef {ReturnType<typeof createSafeDiagnosticShareModel>} Snapshot */

/** @param {Snapshot | null} previous */
export function checkRevision(text, previous = null) {
  const diagnosis = diagnoseExperienceText(text);
  if (!diagnosis.report) {
    return { previous, current: null, comparison: null, message: diagnosis.message };
  }

  const model = createSafeDiagnosticShareModel(diagnosis.report);
  const comparison = previous ? {
    added: SHARE_DIMENSIONS.filter(([key]) => !previous.dimensions[key] && model.dimensions[key]).map(([, label]) => label),
    removed: SHARE_DIMENSIONS.filter(([key]) => previous.dimensions[key] && !model.dimensions[key]).map(([, label]) => label),
    privacyChange: model.privacyRiskCount - previous.privacyRiskCount,
  } : null;
  return { previous, current: { ...diagnosis, model }, comparison, message: "" };
}

// Editing invalidates every share action. Only the last successful, public-safe summary survives.
/** @param {ReturnType<typeof checkRevision> | null} [session] */
export function beginRevision(session = null) {
  const previous = session?.current?.model ?? session?.previous ?? null;
  return { previous, current: null, comparison: null, message: "" };
}

export function createExperienceDraft(rawText) {
  const text = typeof rawText === "string" ? rawText.trim() : "";
  return {
    projects: [{
      title: "即时诊断项目",
      diagnosticText: text,
    }],
  };
}

export function diagnoseExperienceText(rawText) {
  const text = typeof rawText === "string" ? rawText.trim() : "";
  if (text.length < MIN_EXPERIENCE_LENGTH) {
    return {
      ok: false,
      message: `请至少输入 ${MIN_EXPERIENCE_LENGTH} 个字，尽量包含你的动作和结果。`,
    };
  }

  const report = auditPortfolioDraft(createExperienceDraft(text));
  return {
    ok: true,
    report,
    safeSummary: createSafeDiagnosticSummary(report),
  };
}
