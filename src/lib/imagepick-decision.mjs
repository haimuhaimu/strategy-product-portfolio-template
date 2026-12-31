const source = "https://github.com/haimuhaimu/image-pick/blob/05172f8156f7a3c70ff3abb59e4e4065c4a1576b";
export const artworkSource = source + "/scripts/demo.mjs#L69-L124";
export const contractSource = source + "/docs/contract.md#L76-L78";

const outcomes = {
  wrong: {
    status: "wrong-version",
    title: "圆居中了，暖金色却丢了。",
    detail: "假设只移动 V3 的圆，不改配色，就会得到这张蓝灰稿。实际用 V2 的回执交接 V3，ImagePick 会拒绝。",
    preview: "blue",
    proof: {
      claim: "测试另存了一个新版本。无论传入新旧哪份摘要，旧回执都不能用于新版；回到原版，交接仍然有效。",
      label: "看跨版本测试",
      href: source + "/tests/handoff-flow.test.mjs#L119-L135",
    },
  },
  ready: {
    status: "ready",
    title: "圆回到中间，暖金色也在。",
    detail: "回执和原图对得上。Agent 可以从 V2 另存一张返修稿，V3 留作备选。新稿还要交给用户复评。",
    preview: "gold",
    proof: {
      claim: "交接代码先比对相册内容摘要，再按提交编号取回那一次评价。只有明确标为返修的图片会交给 Agent，原图要保留。",
      label: "看交接代码",
      href: source + "/src/handoff.mjs#L3-L31",
    },
  },
  waiting: {
    status: "waiting",
    title: "先等一句确认，暂时没有新图。",
    detail: "你问：“要改的是金色那张吗？” 这样能澄清意图，但要多等一次回复，之后仍得核对原图。",
    preview: null,
    proof: {
      claim: "追问是本例模拟的人工选择。ImagePick 只提供交接信息，不会自动问人或启动模型。执行前，接手的 Agent 仍要核验版本。",
      label: "看交接约定",
      href: contractSource,
    },
  },
  stale: {
    status: "stale",
    title: "文件名没变，图已经不是那一张。",
    detail: "回执和现在的文件对不上，交接停止。找回原图再核对，或让用户重新评价换过的图。",
    preview: null,
    proof: {
      claim: "测试把同一路径下的图片换掉。旧页面还能显示旧图，但交接命令重新读盘后拒绝了旧回执，历史记录仍在。",
      label: "看同名换图测试",
      href: source + "/tests/handoff-flow.test.mjs#L138-L157",
    },
  },
};

/**
 * Simulate one decision, never a live handoff. Blue is a counterfactual
 * preview, not a successful ImagePick edit.
 * @param {"latest" | "receipt" | "ask" | "confirmed"} choice
 * @param {boolean} replaced
 */
export function decideRevision(choice, replaced) {
  if (choice === "latest") return outcomes.wrong;
  if (choice === "ask") return outcomes.waiting;
  return replaced ? outcomes.stale : outcomes.ready;
}
