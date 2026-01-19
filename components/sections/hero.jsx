"use client";

import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function HeroSection() {
  const router = useRouter();

  return (
    <section
      id="hero"
      className="w-full bg-background relative overflow-hidden"
    >
      <Container>
        <div className="relative py-16 md:py-20">
          <div className="max-w-180 space-y-3">
            <h1
              className="
                text-[26px]
                sm:text-[32px]
                md:text-[36px]
                font-medium
                leading-[1.12]
                tracking-tight
              "
            >
              Create GST Invoices in Minutes
            </h1>

            <p className="text-[14px] md:text-[16px] text-muted-foreground leading-relaxed max-w-140">
              Simple billing for vendors.
              <br />
              No accounting knowledge required.
              <br />
              Create, download, and share GST invoices in just a few clicks.
            </p>

            <div className="pt-1">
              <Button
                onClick={() => router.push("/login")}
                className="
                  h-8
                  px-5
                  rounded-full
                  text-[13px]
                  bg-primary
                  text-primary-foreground
                  hover:bg-primary/90
                  cursor-pointer
                "
              >
                Get Started Free
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
