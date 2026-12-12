import type { Metadata, Viewport } from "next";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { PageTransition } from "@/components/motion/PageTransition";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "SK Barangay Bacungan",
  description:
    "Sangguniang Kabataan ng Barangay Bacungan, Naujan, Oriental Mindoro.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fil">
      <body>
        <SmoothScroll>
          <PageTransition />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
