"use client";

import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroSection } from "@/components/sections/hero";
import { FeaturesSection } from "@/components/sections/features";
import { HowItWorksSection } from "@/components/sections/howItWorks";
import { FAQSection } from "@/components/sections/faqs";
// import { PricingSection } from "@/components/sections/pricing";
import { TryBillowSection } from "@/components/sections/cta";

export default function Page() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-14">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        {/* <PricingSection /> */}
        <FAQSection />
        <TryBillowSection />
      </main>
      <Footer />
    </div>
  );
}
