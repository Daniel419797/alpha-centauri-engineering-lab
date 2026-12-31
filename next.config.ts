import type { NextConfig } from "next";

// Allow a verification build/start to use its own output folder so it never clobbers
// a `next dev` server that is running in the same working tree.
const distDir = process.env.NEXT_DIST_DIR?.trim() || ".next";

// Static GitHub Pages mirror. The repository is served from a project subpath
// (https://<owner>.github.io/<repo>/) unless PAGES_BASE_PATH overrides it.
const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages
  ? (process.env.PAGES_BASE_PATH ?? "/alpha-centauri-engineering-lab")
  : "";

const config: NextConfig = {
  reactStrictMode: true,
  distDir,
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default config;
