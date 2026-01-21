"use client";

import { useEffect, useState } from "react";
import { account } from "@/lib/appwrite";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroSection } from "@/components/sections/hero";
import { FeaturesSection } from "@/components/sections/features";
import { HowItWorksSection } from "@/components/sections/howItWorks";
import { PricingSection } from "@/components/sections/pricing";
import { FAQSection } from "@/components/sections/faqs";
import { TryBillowSection } from "@/components/sections/cta";

export default function Page() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await account.get();
      setUser(userData);
    } catch (error) {
      console.log("User not authenticated");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} setUser={setUser} />
      <main className="flex-1 pt-14">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <PricingSection user={user} />
        <FAQSection />
        <TryBillowSection />
      </main>
      <Footer />
    </div>
  );
}
