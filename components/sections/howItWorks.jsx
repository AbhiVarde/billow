import { Container } from "@/components/container";

const STEPS = [
  {
    title: "Login",
    description: "Sign in to your Billow account to get started.",
  },
  {
    title: "Add business details",
    description: "Enter your business and GST information once.",
  },
  {
    title: "Create invoice",
    description: "Create a GST-ready invoice in a few clicks.",
  },
  {
    title: "Download or share",
    description: "Download PDFs or share invoices instantly.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="w-full bg-background">
      <Container>
        <div className="py-20 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="max-w-160">
            <h2 className="text-[24px] md:text-[32px] font-medium tracking-tight">
              How it works
            </h2>
            <p className="mt-2 text-[15px] md:text-[17px] text-muted-foreground">
              From login to invoice in just a few simple steps.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {STEPS.map((step) => (
              <div
                key={step.title}
                className="
                  bg-card
                  rounded-lg
                  p-6
                  min-h-24
                "
              >
                <h3 className="text-[16px] font-medium mb-1">{step.title}</h3>
                <p className="text-[14px] text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
