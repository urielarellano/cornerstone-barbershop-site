import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Set only by .github/workflows/preview.yml, which publishes plain files to GitHub Pages.
const previewPath = process.env.PREVIEW_PATH;

const nextConfig: NextConfig = {
  ...(previewPath && { output: "export", basePath: previewPath }),
  images: {
    unoptimized: Boolean(previewPath),
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/photos/**", supabaseUrl)]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
