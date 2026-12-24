import Nav from "@/components/landing/Nav";
import Hero from "@/components/landing/Hero";
import Problem from "@/components/landing/Problem";
import FeatureTabs from "@/components/landing/FeatureTabs";
import Arena from "@/components/landing/Arena";
import Audiences from "@/components/landing/Audiences";
import HowItWorks from "@/components/landing/HowItWorks";
import AllInOne from "@/components/landing/AllInOne";
import Compare from "@/components/landing/Compare";
import Cta from "@/components/landing/Cta";
import Faq from "@/components/landing/Faq";
import Footer from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main>
        <Hero />
        <Problem />
        <FeatureTabs />
        <Arena />
        <Audiences />
        <HowItWorks />
        <AllInOne />
        <Compare />
        <Cta />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
