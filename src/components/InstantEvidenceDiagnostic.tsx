"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { DiagnosticResultView } from "@/components/diagnostic/DiagnosticResultView";
import {
  getCurrentDiagnosticExperienceUrl,
  useDiagnosticShare,
} from "@/components/diagnostic/useDiagnosticShare";
import {
  createEvidenceShareCardSvg,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
} from "@/lib/evidence-share-card.mjs";
import { beginRevision, checkRevision, MIN_EXPERIENCE_LENGTH } from "@/lib/instant-diagnostic.mjs";

const SAMPLE_BEFORE = "负责新作者成长，推动产品和算法团队上线触达方案，效果不错。";
const SAMPLE_EXPERIENCE = "我负责新作者成长策略，先按活跃阶段拆分样本并分析转化漏斗，再与产品、算法团队共同上线分层触达规则。上线后观察 30 天，新作者关键行为完成率相比基线明显提升（具体数据已脱敏）。我负责问题定义、规则设计和复盘看板，研发与上线结果属于团队；长期留存仍待验证。";

type Session = ReturnType<typeof checkRevision>;

export function InstantEvidenceDiagnostic() {
  const [experience, setExperience] = useState("");
  const [session, setSession] = useState<Session>(() => beginRevision());
  const [ownDraft, setOwnDraft] = useState<{ experience: string; session: Session } | null>(null);
  const [exampleBefore, setExampleBefore] = useState("");
  const { current, previous, message } = session;
  const report = current?.report;
  const safeSummary = current?.safeSummary;
  const [copyStatus, setCopyStatus] = useState("复制诊断摘要");
  const [downloadStatus, setDownloadStatus] = useState("可下载不含原文的 PNG 分享卡");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    getShareSignal,
    sharedResult,
    shareLinkStatus,
    copyShareLink,
    clearSharedResult,
    resetShareLinkStatus,
  } = useDiagnosticShare();

  const resetActions = useCallback(() => {
    setCopyStatus("复制诊断摘要");
    setDownloadStatus("可下载不含原文的 PNG 分享卡");
    resetShareLinkStatus();
  }, [resetShareLinkStatus]);

  const loadExample = useCallback((text: string, before: string) => {
    setOwnDraft((saved) => saved ?? { experience, session });
    const baseline = checkRevision(before).current?.model;
    setExperience(text);
    setExampleBefore(baseline ? before : "");
    setSession(checkRevision(text, baseline));
    clearSharedResult();
    resetActions();
  }, [clearSharedResult, experience, resetActions, session]);

  useEffect(() => {
    function loadSharedExample(event: Event) {
      const detail = (event as CustomEvent<{ text?: unknown; before?: unknown }>).detail;
      if (typeof detail?.text === "string") loadExample(detail.text, typeof detail.before === "string" ? detail.before : "");
    }

    window.addEventListener("portfolio:load-diagnostic-example", loadSharedExample);
    return () => window.removeEventListener("portfolio:load-diagnostic-example", loadSharedExample);
  }, [loadExample]);

  function editExperience(text: string) {
    setExperience(text);
    setExampleBefore("");
    setSession(beginRevision(session));
    if (current) resetActions();
  }

  function runDiagnostic() {
    const next = checkRevision(experience, previous);
    setSession(next);
    if (next.current) clearSharedResult();
    resetActions();
  }

  async function copySummary() {
    if (!safeSummary) return;
    const signal = getShareSignal();
    try {
      await navigator.clipboard.writeText(safeSummary);
      if (!signal.aborted) setCopyStatus("已复制，不含原文");
    } catch {
      if (!signal.aborted) setCopyStatus("复制失败，请手动记录结果");
    }
  }

  async function downloadShareCard() {
    if (!report) return;
    const signal = getShareSignal();
    setDownloadStatus("正在本地生成 PNG…");
    const svg = createEvidenceShareCardSvg(report, getCurrentDiagnosticExperienceUrl());
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));

    try {
      const image = new Image();
      image.decoding = "async";
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("SVG image failed to load"));
        image.src = svgUrl;
      });
      if (signal.aborted) return;
      const canvas = document.createElement("canvas");
      canvas.width = SHARE_CARD_WIDTH;
      canvas.height = SHARE_CARD_HEIGHT;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);
      const png = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG conversion failed")), "image/png");
      });
      if (signal.aborted) return;
      const downloadUrl = URL.createObjectURL(png);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "portfolio-evidence-check.png";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
      setDownloadStatus("分享卡已下载，不含原文");
    } catch {
      if (!signal.aborted) setDownloadStatus("生成失败，请换用支持 Canvas 的现代浏览器");
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  function tryMyself() {
    clearSharedResult();
    if (ownDraft) setExperience(ownDraft.experience);
    setSession(ownDraft?.session ?? beginRevision());
    setOwnDraft(null);
    setExampleBefore("");
    resetActions();
    window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      textareaRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      textareaRef.current?.focus({ preventScroll: true });
    });
  }

  const localModel = current?.model;

  return (
    <section id="instant-diagnostic" className="scroll-mt-16 border-y border-[#14110e]/15 bg-[#14110e] px-4 py-8 text-[#fffaf0] sm:px-8 sm:py-12" aria-labelledby="instant-diagnostic-title">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-8">
          <div>
            <h2 id="instant-diagnostic-title" className="text-balance font-serif text-3xl font-semibold leading-tight sm:text-5xl sm:leading-tight">这段经历，还缺什么证据？</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#d8c7b6] sm:text-base">先测一段，再按追问改一句。复测时，看看哪些证据补上了，哪些没再识别到。</p>
            <div className="mt-4 grid gap-2 text-sm text-[#d8c7b6]">
              <p><strong className="text-white">本地运行：</strong>内容只进入当前页面内存，刷新即清空。</p>
              <p><strong className="text-white">诚实边界：</strong>这是结构诊断，不是事实核验，也不会替你编造结果。</p>
            </div>
          </div>

          <div className="border border-white/20 bg-[#fffaf0] p-5 text-[#14110e] shadow-[9px_9px_0_rgba(216,75,40,0.42)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label htmlFor="experience-diagnostic-input" className="font-semibold">{ownDraft ? "示例练习稿" : "我的项目经历"}</label>
              {!ownDraft && <button type="button" onClick={() => loadExample(SAMPLE_EXPERIENCE, SAMPLE_BEFORE)} className="text-sm font-semibold text-[#9d2119] underline underline-offset-4 hover:text-[#c92a20]">看改写示例</button>}
            </div>
            <textarea
              ref={textareaRef}
              id="experience-diagnostic-input"
              value={experience}
              onChange={(event) => editExperience(event.target.value)}
              rows={5}
              placeholder="例如：我负责什么问题，做了哪些判断和动作，结果如何，观察了多久，哪些由我完成……"
              className="mt-3 w-full resize-y border border-[#14110e]/40 bg-white p-3 text-base leading-7 outline-none transition placeholder:text-[#6e645b] focus:border-[#c92a20] focus:ring-2 focus:ring-[#c92a20]/20"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#80654d]">
              <span>{experience.trim().length} 字 · 至少 {MIN_EXPERIENCE_LENGTH} 字</span>
              <span>不会上传或保存原文</span>
            </div>
            <button type="button" onClick={current ? () => textareaRef.current?.focus() : runDiagnostic} className="feedback-button mt-4 w-full bg-[#c92a20] px-5 py-3.5 font-semibold text-white transition hover:bg-[#a92119] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1437d6]">
              {current ? "继续修改这段经历" : previous ? "复测并对比" : "立即诊断证据"}
            </button>
            <div role="status" aria-atomic="true">
              {message && <p className="mt-3 text-sm text-[#9d2119]">{message}</p>}
              {previous && !current && <p className="mt-3 text-sm text-[#6e5743]">上次 {previous.totalScore}/5，修改后请重新诊断。{previous.priorityQuestion}</p>}
              {current && (
                <RevisionSummary session={session} exampleBefore={exampleBefore} />
              )}
            </div>
            {(ownDraft || previous || current) && (
              <button type="button" onClick={tryMyself} className="mt-3 py-1 text-sm font-semibold text-[#80654d] underline underline-offset-4 hover:text-[#c92a20]">
                {ownDraft ? (ownDraft.experience ? "返回我的经历" : "退出示例，测我的经历") : "清除对比，保留文字"}
              </button>
            )}
          </div>
        </div>

        {sharedResult ? <DiagnosticResultView model={sharedResult} shared onTryMyself={tryMyself} /> : null}
        {localModel ? (
          <DiagnosticResultView
            model={localModel}
            actions={(
              <>
                <button type="button" onClick={() => void copyShareLink(report)} className="feedback-button bg-[#f3a08a] px-4 py-3 text-sm font-semibold text-[#14110e] transition hover:bg-white" aria-describedby="share-link-feedback">一键复制可转发链接（不含原文）</button>
                <button type="button" onClick={() => void downloadShareCard()} className="feedback-button border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#f3a08a] hover:text-[#f3a08a]" aria-describedby="share-link-feedback">下载安全分享卡</button>
                <button type="button" onClick={() => void copySummary()} className="feedback-button border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#f3a08a] hover:text-[#f3a08a]">{copyStatus}</button>
              </>
            )}
            feedback={<p id="share-link-feedback" role="status" aria-live="polite" className="mt-3 text-xs leading-5 text-[#d8c7b6]">{shareLinkStatus} · {downloadStatus}</p>}
          />
        ) : null}
      </div>
    </section>
  );
}

function RevisionSummary({ session, exampleBefore }: {
  session: Session;
  exampleBefore: string;
}) {
  const { previous, current, comparison } = session;
  if (!current) return null;
  const { model } = current;

  return (
    <div className="mt-4 space-y-2 text-sm leading-6">
      {exampleBefore && <p className="text-[#6e5743]">示例原句：{exampleBefore}</p>}
      <p className="flex flex-wrap items-baseline gap-x-3 font-semibold">
        {previous ? (exampleBefore ? "示例改写前后" : "上次 → 本次") : "本次证据覆盖"}
        <strong className="font-mono text-xl tabular-nums">
          {previous && `${previous.totalScore}/5 → `}{model.totalScore}/5
        </strong>
      </p>
      {comparison && (
        <div>
          {comparison.added.length > 0 && <p className="text-[#216241]">新识别：{comparison.added.join("、")}</p>}
          {comparison.removed.length > 0 && <p className="text-[#9d2119]">不再识别：{comparison.removed.join("、")}</p>}
          {!comparison.added.length && !comparison.removed.length && <p>识别到的证据类别没有变化。</p>}
          {comparison.privacyChange !== 0 && <p>隐私风险：{previous?.privacyRiskCount} 类 → {model.privacyRiskCount} 类</p>}
        </div>
      )}
      <p className="border-l-2 border-[#c92a20] pl-3 font-semibold">{model.priorityQuestion}</p>
    </div>
  );
}
