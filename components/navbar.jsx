"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Equal, X } from "lucide-react";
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

  if (user) {
    return (
      <header className="fixed top-0 left-0 z-50 w-full bg-background">
        <Container>
          <div className="h-14 flex items-center justify-between">
            <h1 className="text-[17px] font-medium tracking-tight">Billow</h1>

            <div className="flex items-center gap-3">
              <p className="hidden sm:block text-[13px] text-muted-foreground">
                {user.email}
              </p>
              <ThemeToggle />
              <Button
                onClick={handleLogout}
                className="h-7 px-3 text-[13px] rounded-full font-normal bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Logout
              </Button>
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
            <Link href="/#features" className="text-[15px] hover:opacity-70">
              Features
            </Link>
            <Link
              href="/#how-it-works"
              className="text-[15px] hover:opacity-70"
            >
              How it works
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
                href="/#features"
                onClick={() => setIsMenuOpen(false)}
                className="text-[16px] hover:opacity-70"
              >
                Features
              </Link>

              <Link
                href="/#how-it-works"
                onClick={() => setIsMenuOpen(false)}
                className="text-[16px] hover:opacity-70"
              >
                How it works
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
