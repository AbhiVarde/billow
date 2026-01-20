"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Equal, X, LogOut } from "lucide-react";
import { Container } from "@/components/container";
import { account } from "@/lib/appwrite";
import { toast } from "sonner";

export function Navbar({ user = null }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await account.deleteSession("current");
      toast.success("Logged out successfully");
      router.push("/");
    } catch {
      toast.error("Failed to logout");
    }
  };

  const getInitials = (user) => {
    if (user.name) {
      return user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return user.email.charAt(0).toUpperCase();
  };

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", `#${id}`);
      setIsMenuOpen(false);
    }
  };

  if (user) {
    return (
      <header className="fixed top-0 left-0 z-50 w-full bg-background">
        <Container>
          <div className="h-14 flex items-center justify-between">
            <h1 className="text-[17px] font-medium tracking-tight">Billow</h1>

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-[11px] font-medium">
                {getInitials(user)}
              </div>

              <ThemeToggle />

              <button
                onClick={handleLogout}
                aria-label="Logout"
                className="flex items-center justify-center w-5 h-5 rounded-full bg-transparent hover:opacity-70 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Container>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-background">
      <Container>
        <div className="h-14 flex items-center justify-between">
          <Link href="/" className="text-[17px] font-medium tracking-tight">
            Billow
          </Link>

          <nav className="hidden md:flex items-center gap-4">
            <Link
              href="#features"
              onClick={(e) => scrollToSection(e, "features")}
              className="text-[15px] hover:opacity-70"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              onClick={(e) => scrollToSection(e, "how-it-works")}
              className="text-[15px] hover:opacity-70"
            >
              How it works
            </Link>
            <Link
              href="#faqs"
              onClick={(e) => scrollToSection(e, "faqs")}
              className="text-[15px] hover:opacity-70"
            >
              FAQs
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => router.push("/login")}
              className="h-7 px-3 text-[13px] rounded-full font-normal bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Login
            </Button>

            <div className="hidden md:block">
              <ThemeToggle />
            </div>

            <button
              onClick={() => setIsMenuOpen((v) => !v)}
              className="md:hidden"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Equal className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {isMenuOpen && (
        <div className="md:hidden fixed top-14 left-0 z-50 w-full h-[calc(100vh-56px)] bg-background">
          <Container className="h-full">
            <nav className="flex flex-col h-full pt-8 gap-3">
              <Link
                href="#features"
                onClick={(e) => scrollToSection(e, "features")}
                className="text-[16px] hover:opacity-70"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                onClick={(e) => scrollToSection(e, "how-it-works")}
                className="text-[16px] hover:opacity-70"
              >
                How it works
              </Link>
              <Link
                href="#faqs"
                onClick={(e) => scrollToSection(e, "faqs")}
                className="text-[16px] hover:opacity-70"
              >
                FAQs
              </Link>

              <div className="mt-auto pb-6">
                <ThemeToggle />
              </div>
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}
