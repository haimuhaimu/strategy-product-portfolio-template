"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { artworkSource, contractSource, decideRevision } from "@/lib/imagepick-decision.mjs";
import { withBasePath } from "@/lib/paths";
import styles from "./ImagePickDecision.module.css";

const choices = [
  ["latest", "改最新的 V3"],
  ["receipt", "按回执改 V2"],
  ["ask", "先问清楚"],
] as const;
type Choice = Parameters<typeof decideRevision>[0];

function Print({ file, alt }: { file: string; alt: string }) {
  return <Image unoptimized src={withBasePath(`/images/imagepick/${file}.png`)} alt={alt} width={720} height={900} />;
}

function Proof({ proof }: { proof: ReturnType<typeof decideRevision>["proof"] }) {
  return (
    <details className={styles.proof} onToggle={({ currentTarget }) => {
      if (currentTarget.open) currentTarget.scrollIntoView({ block: "nearest" });
    }}>
      <summary>凭什么？</summary>
      <p>{proof.claim}</p>
      <div className={styles.links}>
        <a href={proof.href} target="_blank" rel="noopener noreferrer">{proof.label} ↗</a>
        {proof.href !== contractSource && <a href={contractSource} target="_blank" rel="noopener noreferrer">交接约定 ↗</a>}
        <a href={artworkSource} target="_blank" rel="noopener noreferrer">示例图来源 ↗</a>
      </div>
      <p className={styles.note}>图和意见来自 ImagePick 的公开合成示例。这里把它们编成 V2、V3 两稿，模拟不同选择。ImagePick 本身不调用模型、不改图。</p>
    </details>
  );
}

export function ImagePickDecision() {
  const play = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [replaced, setReplaced] = useState(false);
  const result = choice && decideRevision(choice, replaced);
  const selected = choice === "confirmed" ? "ask" : choice;

  useEffect(() => {
    if (choice || replaced) play.current?.scrollIntoView({ block: "nearest" });
  }, [choice, replaced]);

  function reset() {
    setChoice(null);
    setReplaced(false);
    play.current?.querySelector("button")?.focus({ preventScroll: true });
    play.current?.closest("section")?.scrollIntoView({ block: "start" });
  }

  return (
    <section id="imagepick-decision" className={styles.stage} aria-labelledby="decision-title">
      <div className={styles.sheet}>
        <div className={styles.bar}>
          <span><b>ImagePick</b> 返修模拟</span>
          <a href="#instant-diagnostic">诊断一段经历 ↓</a>
        </div>
        <div className={styles.layout}>
          <div className={styles.brief}>
            <h1 id="decision-title">AI 该从哪张图改起？</h1>
            <p>用户提交了 V2 的返修意见，拿到回执。AI 动手前，设计师又另存了一张 V3。</p>
          </div>
          <div className={styles.desk}>
            <div className={styles.prints}>
              <figure>
                <Print file="v2" alt="V2 提交时的画面，暖金色圆偏左" />
                <figcaption><b>V2</b> 反馈原稿</figcaption>
              </figure>
              <figure>
                <Print file="v3" alt="V3 另一个方案，蓝灰色圆偏右" />
                <figcaption><b>V3</b> 最新备选</figcaption>
              </figure>
            </div>
            <blockquote>“把圆移回中间，保留暖金色和留白。”</blockquote>
            <p className={styles.receipt}>用户提交的返修意见，附在 V2 上</p>
          </div>
          <div className={styles.play} ref={play}>
            <div className={styles.choices} role="group" aria-label="选择返修方式">
              {choices.map(([id, label], index) => (
                <button key={id} type="button" aria-pressed={selected === id}
                  onClick={() => setChoice(selected === id ? null : id)}>
                  <span aria-hidden="true">{"ABC"[index]}</span>{label}
                </button>
              ))}
            </div>
            <label className={styles.swap}>
              <input type="checkbox" checked={replaced} onChange={event => setReplaced(event.target.checked)} />
              模拟 V2 文件被同名替换
            </label>
            <div className={styles.outcome} role="status" aria-atomic="true">
              {replaced && <p className={styles.warning}>上图是提交时的快照，磁盘上的 V2 已经换了内容。</p>}
              {result ? (
                <div className={styles.preview} key={result.status}>
                  {result.preview && (
                    <figure>
                      <Print file={result.preview} alt={result.preview === "blue" ? "蓝灰色圆居中" : "暖金色圆居中"} />
                      <figcaption>{result.status === "ready" ? "返修预演" : "错改预演"}</figcaption>
                    </figure>
                  )}
                  <div>
                    {choice === "confirmed" && <p className={styles.reply}>用户回复：“对，改 V2，V3 留着。”</p>}
                    <h2>{result.title}</h2>
                    <p>{result.detail}</p>
                  </div>
                </div>
              ) : (
                <p>选一种处理方式看后果。随时换选项，比较同一条意见会改出什么。</p>
              )}
            </div>
            {result && (
              <div className={styles.actions}>
                {choice === "ask" && <button type="button" onClick={() => {
                  play.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
                  setChoice("confirmed");
                }}>查看回复并核对原图 →</button>}
                <Proof key={result.status} proof={result.proof} />
                <button type="button" onClick={reset}>重新来过</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
