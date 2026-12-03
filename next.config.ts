import type { NextConfig } from "next";

// Static export for GitHub Pages: STATIC_EXPORT=1 (set in the deploy workflow).
// Normal `next dev` / Vercel builds are unchanged.
const isStaticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = isStaticExport
  ? {
      output: "export",
      trailingSlash: true,
      basePath,
      images: {
        loader: "custom",
        loaderFile: "./src/lib/image-loader.ts",
      },
    }
  : {
      images: {
        qualities: [70, 75],
        dangerouslyAllowSVG: true,
        contentDispositionType: "attachment",
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
      },
    };

export default nextConfig;
