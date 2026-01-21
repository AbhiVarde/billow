import { Container } from "@/components/container";
import { Check } from "lucide-react";

export function PricingSection() {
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
                  <span>Basic customer management</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Print invoices only</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>No support</span>
                </li>
              </ul>
            </div>

            <div className="rounded-lg bg-card p-6">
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

              <ul className="space-y-2 text-[14px] text-muted-foreground">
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
                  <span>Share & download invoices</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-0.5 text-foreground" />
                  <span>Priority support</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
