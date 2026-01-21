"use client";

import { useEffect, useState } from "react";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { Query } from "appwrite";
import { Container } from "@/components/container";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PricingSection() {
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    const fetchProStatus = async () => {
      try {
        const user = await account.get();
        const userDocs = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.USERS,
          [Query.equal("userId", user.$id)],
        );

        if (userDocs.documents.length > 0) {
          setIsPro(!!userDocs.documents[0].isPro);
        }
      } catch (err) {
        setIsPro(false);
      }
    };

    fetchProStatus();
  }, []);

  return (
    <section id="pricing" className="w-full bg-background">
      <Container>
        <div className="py-20 md:py-24">
          <div className="max-w-160 mb-12">
            <h2 className="text-[24px] md:text-[32px] font-medium tracking-tight">
              Pricing
            </h2>
            <p className="mt-2 text-[15px] md:text-[17px] text-muted-foreground">
              Simple pricing. No hidden charges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="rounded-lg bg-card p-6">
              <h3 className="text-[16px] font-medium mb-1">Free</h3>
              <p className="text-[14px] text-muted-foreground mb-4">
                For individuals getting started
              </p>

              <div className="mb-6">
                <span className="text-[32px] font-medium">₹0</span>
                <span className="text-muted-foreground text-[14px]">
                  /month
                </span>
              </div>

              <ul className="space-y-2 text-[14px] text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Up to 5 GST invoices per month</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Basic customer & product management</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Up to 5 customers</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Up to 10 products</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>1-time PDF download per invoice</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>No support</span>
                </li>
              </ul>
            </div>

            <div className="rounded-lg bg-card p-6 flex flex-col">
              <h3 className="text-[16px] font-medium mb-1">Pro</h3>
              <p className="text-[14px] text-muted-foreground mb-4">
                For growing businesses
              </p>

              <div className="mb-6">
                <span className="text-[32px] font-medium">₹1499</span>
                <span className="text-muted-foreground text-[14px]">
                  /month
                </span>
              </div>

              <ul className="space-y-2 text-[14px] text-muted-foreground mb-6">
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Up to 50 GST invoices per month</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Advanced customer & product management</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Up to 100 customers</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Up to 200 products</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Unlimited PDF downloads</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Priority support</span>
                </li>
              </ul>

              {isPro ? (
                <Button
                  variant="default"
                  className="h-8 px-5 rounded-full text-[13px] bg-primary hover:bg-primary disabled:bg-primary disabled:opacity-100 disabled:cursor-not-allowed"
                  disabled
                >
                  Activated
                </Button>
              ) : (
                <Button
                  asChild
                  className="h-8 px-5 rounded-full text-[13px] bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=teambillow@gmail.com&su=Upgrade to Billow Pro&body=My registered email is _____"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Upgrade to Pro
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
