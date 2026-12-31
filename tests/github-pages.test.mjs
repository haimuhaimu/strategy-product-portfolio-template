import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  getGithubPagesBasePath,
  getSiteUrl,
  getStaticPageHref,
  normalizeBasePath,
  withBasePath,
} from "../src/lib/github-pages.mjs";
import { getActiveTemplateId } from "../src/lib/templates.mjs";

const projectRoot = path.resolve(import.meta.dirname, "..");
const repository = process.env.GITHUB_REPOSITORY || "octocat/portfolio";
const fakeBaiduVerification = "test-only-baidu-verification-token";
const buildEnvironment = {
  ...process.env,
  // The Pages runner has no .env.local from npm run init. Keep the simulated
  // build in sync with the test process while honoring explicit CI overrides.
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? "",
  GITHUB_ACTIONS: "true",
  GITHUB_REPOSITORY: repository,
  NEXT_PUBLIC_BAIDU_SITE_VERIFICATION: fakeBaiduVerification,
};
const expectedBasePath = getGithubPagesBasePath(buildEnvironment);
const expectedSiteUrl = getSiteUrl(buildEnvironment);

function readProjectFile(relativePath) {
  return readFileSync(path.join(projectRoot, relativePath), "utf8");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

test("computes repository and user-site paths with explicit overrides", () => {
  assert.equal(normalizeBasePath("portfolio/"), "/portfolio");
  assert.equal(
    getGithubPagesBasePath({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "octocat/portfolio",
    }),
    "/portfolio",
  );
  assert.equal(
    getGithubPagesBasePath({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "OctoCat/octocat.github.io",
    }),
    "",
  );
  assert.equal(
    getGithubPagesBasePath({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "octocat/portfolio",
      NEXT_PUBLIC_BASE_PATH: "/preview",
    }),
    "/preview",
  );
  assert.equal(
    getGithubPagesBasePath({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "octocat/portfolio",
      NEXT_PUBLIC_BASE_PATH: "false",
    }),
    "",
  );
  assert.equal(
    getGithubPagesBasePath({ GITHUB_REPOSITORY: "octocat/portfolio" }),
    "",
  );
  assert.equal(withBasePath("/images/avatar.svg", "/portfolio"), "/portfolio/images/avatar.svg");
  assert.equal(getStaticPageHref("/config/", "/portfolio"), "/portfolio/config/index.html");
  assert.equal(
    getStaticPageHref("/projects/example/?view=full#results", "/portfolio/"),
    "/portfolio/projects/example/index.html?view=full#results",
  );
});

test("infers the Pages URL while preferring NEXT_PUBLIC_SITE_URL", () => {
  assert.equal(
    getSiteUrl({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "octocat/portfolio",
    }),
    "https://octocat.github.io/portfolio",
  );
  assert.equal(
    getSiteUrl({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "octocat/octocat.github.io",
    }),
    "https://octocat.github.io",
  );
  assert.equal(
    getSiteUrl({
      GITHUB_ACTIONS: "true",
      GITHUB_REPOSITORY: "octocat/portfolio",
      NEXT_PUBLIC_SITE_URL: "https://example.com/",
    }),
    "https://example.com",
  );
});

test("Pages workflow uses official actions, minimal permissions, and deployment controls", () => {
  const workflow = readProjectFile(".github/workflows/deploy-pages.yml");

  assert.match(workflow, /branches:\s*\n\s*- main/u);
  assert.match(workflow, /workflow_dispatch:/u);
  assert.match(workflow, /permissions:\s*\n\s*contents: read\s*\n\s*pages: write\s*\n\s*id-token: write/u);
  assert.match(workflow, /concurrency:\s*\n\s*group: pages/u);
  assert.match(workflow, /actions\/configure-pages@v5/u);
  assert.match(workflow, /actions\/upload-pages-artifact@v4[\s\S]*path: out/u);
  assert.match(workflow, /actions\/deploy-pages@v4/u);
  assert.match(workflow, /environment:\s*\n\s*name: github-pages/u);
});

test("simulated GitHub Pages build prefixes HTML assets and SEO URLs", () => {
  execFileSync(
    process.execPath,
    ["scripts/next-with-wasm.mjs", "build", "--webpack"],
    {
      cwd: projectRoot,
      env: buildEnvironment,
      stdio: "inherit",
    },
  );

  const home = readProjectFile("out/index.html");
  const profile = readProjectFile("out/profile/index.html");
  const start = readProjectFile("out/start/index.html");
  const showcase = readProjectFile("out/showcase/index.html");
  const showcaseDetail = readProjectFile("out/showcase/maintainer-ai-pm/index.html");
  assert.equal(existsSync(path.join(projectRoot, "out/showcase/unknown-entry/index.html")), false);
  const templates = readProjectFile("out/templates/index.html");
  const templateDetails = ["atlas", "growth", "systems", "ai-workflow"].map((id) => ({
    id,
    html: readProjectFile(`out/templates/${id}/index.html`),
  }));
  const config = readProjectFile("out/config/index.html");
  const launchpad = readProjectFile("out/launchpad/index.html");
  const showcaseHelper = readProjectFile("out/launchpad/showcase/index.html");
  const robots = readProjectFile("out/robots.txt");
  const sitemap = readProjectFile("out/sitemap.xml");
  const escapedSiteUrl = escapeRegExp(expectedSiteUrl);
  const escapedBasePath = escapeRegExp(expectedBasePath);

  assert.match(home, new RegExp(`(?:href|src)="${escapedBasePath}/_next/`, "u"));
  assert.match(home, new RegExp(`src="${escapedBasePath}/images/avatar-placeholder\\.svg"`, "u"));
  assert.match(home, new RegExp(`href="${escapedBasePath}/start/index\\.html"`, "u"));
  assert.match(home, new RegExp(`href="${escapedBasePath}/showcase/index\\.html"`, "u"));
  const portfolio = JSON.parse(readProjectFile("data/projects.json"));
  const atlas = getActiveTemplateId(portfolio) === "atlas";
  if (atlas) {
    assert.match(home, /id="instant-diagnostic"/u);
    assert.match(home, /立即诊断证据/u);
    assert.match(home, /内容只进入当前页面内存/u);
    assert.match(home, /id="before-after-examples"/u);
    assert.match(home, /匿名教学示例/u);
    assert.match(home, /载入这段脱敏示例并诊断/u);
  }
  assert.doesNotMatch(home, /early-user-recruitment|首批 20 位|私聊邀请版|社群版|GitHub Star/u);
  if (atlas && portfolio.home.imagePickDecision === true) {
    assert.match(home, /id="imagepick-decision"/u);
    assert.match(home, /href="#instant-diagnostic"/u);
    for (const file of ["v2", "v3", "gold", "blue"]) {
      const asset = `/images/imagepick/${file}.png`;
      assert.ok(existsSync(path.join(projectRoot, "out", asset)), asset);
      if (file.startsWith("v")) assert.ok(home.includes(`src="${expectedBasePath}${asset}"`), asset);
    }
  } else {
    assert.doesNotMatch(home, /id="imagepick-decision"/u);
  }
  assert.match(start, new RegExp(`href="${escapedBasePath}/launchpad/index\\.html"`, "u"));
  assert.match(showcase, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/showcase/"`, "u"));
  assert.match(showcase, /content="index, follow"/u);
  assert.match(showcase, /"@type":"ItemList"/u);
  assert.match(showcase, /"@type":"BreadcrumbList"/u);
  assert.match(showcase, /维护者自测/u);
  assert.match(showcase, /不是第三方用户案例/u);
  assert.match(showcase, /GitHub Issue 会公开显示你的 GitHub 账号/u);
  assert.match(showcase, new RegExp(`href="${escapedBasePath}/showcase/maintainer-ai-pm/index\\.html"`, "u"));
  assert.match(showcase, new RegExp(`href="${escapedBasePath}/launchpad/showcase/index\\.html"`, "u"));
  assert.match(showcase, new RegExp(`href="${escapedBasePath}/index\\.html"`, "u"));
  assert.match(showcaseDetail, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/showcase/maintainer-ai-pm/"`, "u"));
  assert.match(showcaseDetail, new RegExp(`href="${escapedBasePath}/showcase/index\\.html"`, "u"));
  assert.match(showcaseDetail, new RegExp(`href="${escapedBasePath}/launchpad/showcase/index\\.html"`, "u"));
  assert.match(showcaseDetail, /"@type":"CreativeWork"/u);
  assert.match(showcaseDetail, /"@type":"BreadcrumbList"/u);
  assert.match(showcaseDetail, /"sameAs":"https:\/\/haimuhaimu\.github\.io\/strategy-product-portfolio-template\/"/u);
  assert.match(showcaseDetail, /分享这个案例/u);
  assert.match(showcaseDetail, /rel="noopener noreferrer"/u);
  assert.match(start, /skills\/portfolio-story-builder\/SKILL\.md/u);
  for (const { id, html } of templateDetails) {
    assert.match(templates, new RegExp(`href="${escapedBasePath}/templates/${id}/index\\.html"`, "u"));
    assert.match(html, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/templates/${id}/"`, "u"));
    assert.match(html, new RegExp(`href="${escapedBasePath}/templates/index\\.html"`, "u"));
    assert.match(html, /data\/projects\.json/u);
    assert.match(sitemap, new RegExp(`${escapedSiteUrl}/templates/${id}/`, "u"));
  }
  assert.match(
    home,
    new RegExp(`href="${escapedBasePath}/projects/search-quality-ai-answer/index\\.html"`, "u"),
  );
  assert.match(home, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/"`, "u"));
  assert.match(
    home,
    new RegExp(
      `<meta name="baidu-site-verification" content="${fakeBaiduVerification}"\\s*/?>`,
      "u",
    ),
  );
  assert.doesNotMatch(home, /content="wrong-baidu-verification-token"/u);
  execFileSync(process.execPath, ["scripts/check-seo.mjs"], {
    cwd: projectRoot,
    env: buildEnvironment,
    stdio: "inherit",
  });
  assert.throws(
    () =>
      execFileSync(process.execPath, ["scripts/check-seo.mjs"], {
        cwd: projectRoot,
        env: {
          ...buildEnvironment,
          NEXT_PUBLIC_BAIDU_SITE_VERIFICATION:
            "wrong-baidu-verification-token",
        },
        stdio: "pipe",
      }),
    /Command failed/u,
  );

  const homePath = path.join(projectRoot, "out/index.html");
  const assertMutatedSeoFails = (mutatedHome) => {
    writeFileSync(homePath, mutatedHome);
    assert.throws(
      () => execFileSync(process.execPath, ["scripts/check-seo.mjs"], {
        cwd: projectRoot,
        env: buildEnvironment,
        stdio: "pipe",
      }),
      /Command failed/u,
    );
    writeFileSync(homePath, home);
  };
  assertMutatedSeoFails(home.replace(/og-share\.png/u, "missing-share-image.png"));
  assertMutatedSeoFails(home.replace(/content="https:[^"]+og-share\.png"/u, "content=\"/relative-share-image.png\""));
  assertMutatedSeoFails(home.replace(/content="index, follow"/u, "content=\"noindex, nofollow\""));
  assertMutatedSeoFails(home.replace(/content="summary_large_image"/u, "content=\"invalid-card\""));

  assert.match(config, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/config/"`, "u"));
  assert.match(config, new RegExp(`(?:href|src)="${escapedBasePath}/_next/`, "u"));
  assert.match(start, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/start/"`, "u"));
  assert.match(launchpad, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/launchpad/"`, "u"));
  assert.match(launchpad, /content="noindex, nofollow"/u);
  assert.match(launchpad, new RegExp(`href="${escapedBasePath}/launchpad/showcase/index\\.html"`, "u"));
  assert.match(showcaseHelper, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/launchpad/showcase/"`, "u"));
  assert.match(showcaseHelper, /content="noindex, nofollow"/u);
  assert.match(showcaseHelper, new RegExp(`href="${escapedBasePath}/launchpad/index\\.html"`, "u"));
  assert.match(showcaseHelper, /GitHub Issue 不是真正匿名/u);
  assert.match(profile, new RegExp(`<link rel="canonical" href="${escapedSiteUrl}/profile/"`, "u"));
  assert.match(robots, new RegExp(`Allow: ${escapedBasePath || ""}/`, "u"));
  assert.match(robots, new RegExp(`Sitemap: ${escapedSiteUrl}/sitemap\\.xml`, "u"));
  assert.match(robots, new RegExp(`Disallow: ${escapedBasePath || ""}/launchpad/`, "u"));
  assert.match(sitemap, new RegExp(`${escapedSiteUrl}/start/`, "u"));
  assert.match(sitemap, new RegExp(`${escapedSiteUrl}/showcase/`, "u"));
  assert.match(sitemap, new RegExp(`${escapedSiteUrl}/showcase/maintainer-ai-pm/`, "u"));
  assert.doesNotMatch(sitemap, /\/launchpad\//u);
  assert.doesNotMatch(sitemap, /\/launchpad\/showcase\//u);
  assert.match(sitemap, new RegExp(`${escapedSiteUrl}/projects/search-quality-ai-answer/`, "u"));
  if (expectedBasePath) {
    assert.doesNotMatch(home, /(?:href|src)="\/(?:_next|images)\//u);
  }

  const unconfiguredEnvironment = {
    ...buildEnvironment,
    NEXT_PUBLIC_BAIDU_SITE_VERIFICATION: "",
  };
  execFileSync(
    process.execPath,
    ["scripts/next-with-wasm.mjs", "build", "--webpack"],
    {
      cwd: projectRoot,
      env: unconfiguredEnvironment,
      stdio: "inherit",
    },
  );
  const unconfiguredHome = readProjectFile("out/index.html");
  assert.doesNotMatch(unconfiguredHome, /name="baidu-site-verification"/u);
  execFileSync(process.execPath, ["scripts/check-seo.mjs"], {
    cwd: projectRoot,
    env: unconfiguredEnvironment,
    stdio: "inherit",
  });
});
