import { HomeCouncil } from "@/components/sections/HomeCouncil";
import { HomeHero } from "@/components/sections/HomeHero";
import { HomePrograms } from "@/components/sections/HomePrograms";
import { HomeSignature } from "@/components/sections/HomeSignature";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageMotion } from "@/components/motion/PageMotion";

export default function Home() {
  return (
    <main className="home-page" id="home">
      <SiteHeader />
      <HomeHero />
      <HomeSignature />
      <HomePrograms />
      <HomeCouncil />
      <SiteFooter />
      <PageMotion />
    </main>
  );
}
