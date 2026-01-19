"use client";

import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function TryBillowSection() {
  const router = useRouter();

  return (
    <section className="w-full bg-card">
      <Container>
        <div className="py-24 md:py-28 flex flex-col items-center text-center space-y-6">
          <h2 className="text-[28px] sm:text-[32px] md:text-[36px] font-medium tracking-tight">
            Try Billow now.
          </h2>

          <Button
            onClick={() => router.push("/login")}
            className="
              h-8
              px-5
              rounded-full
              text-[14px]
              bg-primary
              text-primary-foreground
              hover:bg-primary/90
              cursor-pointer
            "
          >
            Get Started Free
          </Button>
        </div>
      </Container>
    </section>
  );
}
