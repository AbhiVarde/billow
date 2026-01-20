import { Container } from "@/components/container";

const STEPS = [
  {
    title: "Login",
    description: "Sign in to your Billow account to access your dashboard.",
  },
  {
    title: "Add business details",
    description:
      "Set up your business and GST information once. You can update it anytime.",
  },
  {
    title: "Add customers & products",
    description:
      "Add your customers and products so invoices can be created smoothly.",
  },
  {
    title: "Create invoice",
    description:
      "Select a customer, add products, and generate a GST-ready invoice.",
  },
  {
    title: "Download or share",
    description:
      "Download the invoice PDF or share it instantly with your customer.",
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
