"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { Query } from "appwrite";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroSection } from "@/components/sections/hero";
import { FeaturesSection } from "@/components/sections/features";
import { HowItWorksSection } from "@/components/sections/howItWorks";
import { FAQSection } from "@/components/sections/faqs";
import { TryBillowSection } from "@/components/sections/cta";

export default function Page() {
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuthAndSetup();
  }, []);

  const checkAuthAndSetup = async () => {
    try {
      const userData = await account.get();

      const userDocs = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.USERS,
        [Query.equal("userId", userData.$id)],
      );

      if (
        userDocs.documents.length === 0 ||
        !userDocs.documents[0].isBusinessSetupComplete
      ) {
        router.push("/setup");
      } else {
        router.push("/dashboard");
      }
    } catch {
      setChecking(false);
    }
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-14">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <FAQSection />
        <TryBillowSection />
      </main>
      <Footer />
    </div>
  );
}
