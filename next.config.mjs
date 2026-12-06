/** @type {import('next').NextConfig} */
const basePath = process.env.GITHUB_PAGES ? "/RootPath" : ""

const nextConfig = {
  output: 'export', // Outputs a Single-Page Application (SPA).
  distDir: './dist', // Changes the build output directory to `./dist/`.
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
}

export default nextConfig