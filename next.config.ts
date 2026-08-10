import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],

  // www → non-www 301 永久重導（解決 GSC 重複頁問題）
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.tripkit.org" }],
        destination: "https://tripkit.org/:path*",
        permanent: true,
      },
      // Legacy article CTAs used names from the original tool roadmap. Keep
      // readers on a real, maintained tool instead of sending them to a 404.
      ...[
        ["/tools/checklist", "/tools/packing-list"],
        ["/tools/packing-checklist", "/tools/packing-list"],
        ["/tools/passport-expiry", "/tools/visa"],
        ["/tools/visa-checker", "/tools/visa"],
        ["/tools/etias-check", "/tools/visa"],
        ["/tools/wifi-sim-compare", "/tools/esim"],
        ["/tools/wifi-rental-compare", "/tools/esim"],
        ["/tools/currency-converter", "/tools/currency"],
        ["/tools/budget-calculator", "/tools/budget"],
        ["/tools/budget-planner", "/tools/budget"],
        ["/tools/insurance-compare", "/tools/travel-insurance"],
        ["/tools/credit-card-benefits", "/tools/travel-insurance"],
        ["/tools/power-bank-calculator", "/tools/power-bank"],
        ["/tools/baggage-rules", "/tools/baggage"],
        ["/tools/transport-calculator", "/tools/flight-time"],
        ["/tools/japan-transport", "/tools/flight-time"],
        ["/tools/jr-pass-calculator", "/tools/flight-time"],
        ["/tools/itinerary-planner", "/tools/budget"],
        ["/tools/document-backup", "/tools/packing-list"],
        ["/tools/emergency-contacts", "/tools/visa"],
        ["/tools/flight-search", "/tools/flight-time"],
        ["/tools/flights", "/tools/flight-time"],
        ["/tools/country-info", "/countries"],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
        search: "",
      },
    ],
  },
};

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
  options: {
    remarkPlugins: [["remark-gfm", {}]],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
