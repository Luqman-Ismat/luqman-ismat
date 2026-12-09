/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  async redirects() {
    return [
      { source: "/controls", destination: "/work", permanent: true },
      { source: "/integrations", destination: "/work", permanent: true },
      { source: "/engineering", destination: "/work", permanent: true },
      { source: "/services", destination: "/about", permanent: true },
      { source: "/services/:path*", destination: "/about", permanent: true },
      { source: "/products", destination: "/now", permanent: true },
      { source: "/engivault", destination: "https://www.engivault.com", permanent: true },
      { source: "/engivault/unit-converter", destination: "https://www.engivault.com/calculators/unit-converter", permanent: true },
      { source: "/engivault/calculators/:slug", destination: "https://www.engivault.com/calculators/:slug", permanent: true },
      { source: "/engivault/:path*", destination: "https://www.engivault.com", permanent: true },
      { source: "/ten21", destination: "/", permanent: true },
      { source: "/ten21/:path*", destination: "/", permanent: true },
      { source: "/consulting", destination: "/about", permanent: true },
      { source: "/consulting/:path*", destination: "/about", permanent: true },
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/projects/engivault", destination: "https://www.engivault.com", permanent: true },
      { source: "/projects/field-01", destination: "/", permanent: true },
      { source: "/projects/innovari", destination: "/work", permanent: true },
      { source: "/demos", destination: "/work", permanent: true },
      { source: "/demos/project-controls", destination: "/work/project-controls", permanent: true },
      { source: "/demos/inspection-planning", destination: "/work/interval-planning", permanent: true },
      { source: "/work/inspection-planning", destination: "/work/interval-planning", permanent: true },
      { source: "/work/engivault", destination: "https://www.engivault.com", permanent: true },
      { source: "/demos/:path*", destination: "/work", permanent: true },
      { source: "/portfolio", destination: "/about#experience", permanent: true },
      { source: "/portfolio/:path*", destination: "/about#experience", permanent: true },
      { source: "/indus-blue", destination: "/", permanent: true },
      { source: "/indus-blue/:path*", destination: "/", permanent: true },
      { source: "/apparel", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      { source: "/examples/:path*", headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'" },
        { key: "X-Robots-Tag", value: "noindex" },
      ] },
    ];
  },
  images: {
    formats: ["image/webp", "image/avif"],
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hebbkx1anhila5yf.public.blob.vercel-storage.com",
      },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "www.luqmanismat.com" },
      { protocol: "https", hostname: "i.pinimg.com" },
    ],
  },
  poweredByHeader: false,
  compress: true,
};
export default nextConfig;
