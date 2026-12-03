import type { Metadata } from "next";
import DiyaLoader from "@/components/contest/DiyaLoader";
import MoneyRain from "@/components/contest/MoneyRain";
import QuestHero from "@/components/contest/QuestHero";
import Footer from "@/components/landing/Footer";
import Nav from "@/components/landing/Nav";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "MagicWebs Creator Quest 2026",
  description:
    "Calling all creators at Galgotias University. Register for MagicWebs Creator Quest 2026, showcase your creativity and win exciting prizes.",
  path: "/creator-quest",
});

export default function CreatorQuestPage() {
  return (
    <div className="flex-1 flex flex-col">
      <DiyaLoader />
      <Nav containMobileMenu />
      <main className="flex-1">
        <QuestHero />
        <MoneyRain />
      </main>
      <Footer />
    </div>
  );
}
