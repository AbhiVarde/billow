import { Container } from "@/components/container";

const FEATURES = [
  {
    title: "Easy GST Invoices",
    description: "Create GST-ready invoices in a few simple steps.",
  },
  {
    title: "GST-Compliant PDFs",
    description: "Download clean, GST-ready invoice PDFs accepted everywhere.",
  },
  {
    title: "No Accounting Terms",
    description: "Built for vendors, not accountants.",
  },
  {
    title: "Fast & Clean",
    description: "Finish billing in 2–3 minutes.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="w-full bg-background">
      <Container>
        <div className="py-20 md:py-24">
          <div className="max-w-160 mb-12">
            <h2 className="text-[24px] md:text-[32px] font-medium tracking-tight">
              Features
            </h2>
            <p className="mt-2 text-[15px] md:text-[17px] text-muted-foreground">
              Everything you need to handle GST billing without complexity.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="
                  rounded-lg
                  bg-card
                  p-6
                  min-h-35
                "
              >
                <h3 className="text-[16px] font-medium mb-2">
                  {feature.title}
                </h3>
                <p className="text-[14px] text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
