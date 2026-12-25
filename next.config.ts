import type { NextConfig } from "next";
import { permanentRedirects, temporaryRedirects } from "./src/lib/redirects";
import { buildRedirects } from "./src/lib/build-redirects";

const nextConfig: NextConfig = {
  async redirects() {
    return buildRedirects(permanentRedirects, temporaryRedirects);
  },
};

export default nextConfig;
