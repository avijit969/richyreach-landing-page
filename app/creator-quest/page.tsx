import type { Metadata } from "next";
import CreatorLoader from "@/components/contest/CreatorLoader";
import MoneyRain from "@/components/contest/MoneyRain";
import QuestHero from "@/components/contest/QuestHero";
import Footer from "@/components/landing/Footer";
import Nav from "@/components/landing/Nav";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "MagicWebs Creator Quest 2026",
  description:
    "Calling all creators at Universities. Register for MagicWebs Creator Quest 2026, showcase your creativity and win exciting prizes.",
  path: "/creator-quest",
});

export default function CreatorQuestPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CreatorLoader />
      <Nav containMobileMenu variant="contest" />
      <main className="flex-1">
        <QuestHero />
        <MoneyRain />
      </main>
      <Footer />
    </div>
  );
}
