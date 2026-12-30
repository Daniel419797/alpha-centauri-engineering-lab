import type { NextConfig } from "next";

// Allow a verification build/start to use its own output folder so it never clobbers
// a `next dev` server that is running in the same working tree.
const distDir = process.env.NEXT_DIST_DIR?.trim() || ".next";

const config: NextConfig = {
  reactStrictMode: true,
  distDir,
};

export default config;
