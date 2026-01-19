import { Container } from "@/components/container";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-background">
      <Container>
        <div className="h-14 flex items-center justify-center">
          <p className="text-[14px] font-normal text-muted-foreground leading-none">
            © {currentYear} Billow. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
