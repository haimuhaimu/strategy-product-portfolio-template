import type { Metadata } from "next";
import React from "react";
import { ClosingCTA } from "@/components/ClosingCTA";
import { DiagnosticExamples } from "@/components/DiagnosticExamples";
import { ImagePickDecision } from "@/components/ImagePickDecision";
import { EvidenceSnapshot } from "@/components/EvidenceSnapshot";
import { FeaturedProjectShowcase } from "@/components/FeaturedProjectShowcase";
import { HeroOverview } from "@/components/HeroOverview";
import { HomeEvidenceSection } from "@/components/HomeEvidenceSection";
import { InstantEvidenceDiagnostic } from "@/components/InstantEvidenceDiagnostic";
import { SignatureAtlasSection } from "@/components/SignatureAtlasSection";
import { StaticPageLink } from "@/components/StaticPageLink";
import { TemplateHome } from "@/components/templates/TemplateHome";
import { getActiveTemplate, getContact, getFeaturedProjects, getHomeConfig, getPortfolioData, getProfile, getRoadmap, getStarMap } from "@/lib/projects";
import { createPageMetadata, createSiteJsonLd, DEFAULT_KEYWORDS, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "产品经理与运营作品集",
  description: "粘贴一段项目经历，在浏览器本地获得五维证据诊断；再用自己的 Agent 生成产品经理、AI 产品经理或运营作品集。",
  pathname: "/",
  keywords: DEFAULT_KEYWORDS,
});

export default function Home() {
  const profile = getProfile();
  const home = getHomeConfig();
  const featuredProjects = getFeaturedProjects();
  const activeTemplate = getActiveTemplate();
  const siteJsonLd = createSiteJsonLd();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd) }}
      />
      {activeTemplate === "atlas" ? (
        <main className="home-page" data-motion-template="atlas">
          {home.imagePickDecision === true && <ImagePickDecision />}
          <div className="mx-auto max-w-7xl px-4 sm:px-8"><HeroOverview profile={profile} home={home} /></div>
          <InstantEvidenceDiagnostic />
          <DiagnosticExamples />
          <FeaturedProjectShowcase projects={featuredProjects} />
          <EvidenceSnapshot projects={featuredProjects} />
          <HomeEvidenceSection home={home} />
          <SignatureAtlasSection roadmap={getRoadmap()} starMap={getStarMap()} />
          <ClosingCTA contact={getContact()} />
        </main>
      ) : (
        <TemplateHome template={activeTemplate} data={getPortfolioData()} projects={featuredProjects} />
      )}
      <aside className="border-t border-[var(--template-line)] bg-[var(--template-bg)] px-4 py-5 text-[var(--template-ink)] sm:px-8" aria-label="作品集工具">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-6 text-sm font-semibold">
          <StaticPageLink href="/start/">制作作品集</StaticPageLink>
          <StaticPageLink href="/showcase/">查看社区案例</StaticPageLink>
        </div>
      </aside>
    </>
  );
}
