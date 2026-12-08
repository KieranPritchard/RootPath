/** @type {import('next').NextConfig} */
const isGitHubPages = Boolean(process.env.GITHUB_PAGES) && !process.env.VERCEL
const basePath = isGitHubPages ? "/RootPath" : ""

const nextConfig = {
  ...(isGitHubPages ? { output: "export", distDir: "./dist" } : {}),
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
}

export default nextConfig