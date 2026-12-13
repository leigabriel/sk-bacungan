import { HomeAbout } from "@/components/sections/HomeAbout";
import { HomeCouncil } from "@/components/sections/HomeCouncil";
import { HomeEvents } from "@/components/sections/HomeEvents";
import { HomeFaq } from "@/components/sections/HomeFaq";
import { HomeHero } from "@/components/sections/HomeHero";
import { HomeOfficials } from "@/components/sections/HomeOfficials";
import { HomePrograms } from "@/components/sections/HomePrograms";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageMotion } from "@/components/motion/PageMotion";

export default function Home() {
  return (
    <main className="home-page" id="home">
      <SiteHeader />
      <HomeHero />
      <HomeAbout />
      <HomeEvents />
      <HomePrograms />
      <HomeOfficials />
      <HomeCouncil />
      <HomeFaq />
      <SiteFooter />
      <PageMotion />
    </main>
  );
}
