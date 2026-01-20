import { Container } from "@/components/container";
import { FAQS } from "@/app/contants";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FAQSection() {
  return (
    <section id="faqs" className="w-full bg-background">
      <Container>
        <div className="py-20 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="max-w-160">
            <h2 className="text-[24px] md:text-[32px] font-medium tracking-tight">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-[15px] md:text-[17px] text-muted-foreground">
              Clear answers to common questions about Billow.
            </p>
          </div>

          <Accordion type="single" collapsible defaultValue="item-0">
            {FAQS.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent className="flex flex-col gap-4 text-balance">
                  <p>{faq.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  );
}
