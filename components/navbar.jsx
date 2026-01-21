"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Equal,
  X,
  LogOut,
  User,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";
import { Container } from "@/components/container";
import { account } from "@/lib/appwrite";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar({ user = null, setUser }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await account.deleteSession("current");
      setUser(null);
      toast.success("Logged out successfully");
      router.push("/");
    } catch {
      toast.error("Failed to logout");
    }
  };

  const getInitials = (user) => {
    if (user?.name) {
      return user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return user?.email?.charAt(0)?.toUpperCase() ?? "";
  };

  const scrollToSection = (e, id) => {
    e.preventDefault();

    if (pathname === "/") {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        history.replaceState(null, "", `#${id}`);
        setIsMenuOpen(false);
      }
      return;
    }

    router.push(`/#${id}`);
    setIsMenuOpen(false);
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    router.push("/");
    setIsMenuOpen(false);
  };

  useEffect(() => {
    if (pathname !== "/") return;

    const hash = window.location.hash.replace("#", "");
    if (!hash) return;

    const el = document.getElementById(hash);
    if (!el) return;

    const t = setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth" });
    }, 100);

    return () => clearTimeout(t);
  }, [pathname]);

  const isDashboardPage = pathname === "/dashboard";

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-background">
      <Container>
        <div className="flex h-14 items-center justify-between">
          <Link
            href="/"
            onClick={handleLogoClick}
            className="text-[17px] font-medium tracking-tight hover:opacity-80 transition-opacity"
          >
            Billow
          </Link>

          <nav className="hidden items-center gap-4 md:flex">
            <Link
              href="#features"
              onClick={(e) => scrollToSection(e, "features")}
              className="text-[15px] hover:opacity-70 transition-opacity"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              onClick={(e) => scrollToSection(e, "how-it-works")}
              className="text-[15px] hover:opacity-70 transition-opacity"
            >
              How it works
            </Link>
            {/* <Link
              href="#pricing"
              onClick={(e) => scrollToSection(e, "pricing")}
              className="text-[15px] hover:opacity-70 transition-opacity"
            >
              Pricing
            </Link> */}
            <Link
              href="#faqs"
              onClick={(e) => scrollToSection(e, "faqs")}
              className="text-[15px] hover:opacity-70 transition-opacity"
            >
              FAQs
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="flex items-center gap-1 cursor-pointer transition hover:opacity-80
                        [&[data-state=open]_svg]:rotate-180"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground">
                        {getInitials(user)}
                      </div>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem
                      onClick={() => router.push("/setup")}
                      className="cursor-pointer"
                    >
                      <User className="mr-2 h-4 w-4" />
                      <span className="text-[13px]">Business Profile</span>
                    </DropdownMenuItem>
                    {!isDashboardPage && (
                      <DropdownMenuItem
                        onClick={() => router.push("/dashboard")}
                        className="cursor-pointer"
                      >
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span className="text-[13px]">Dashboard</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span className="text-[13px]">Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="hidden md:block">
                  <ThemeToggle />
                </div>
              </>
            ) : (
              <>
                <Button
                  onClick={() => router.push("/login")}
                  className="h-7 rounded-full bg-primary px-3 text-[13px] font-normal text-primary-foreground hover:bg-primary/90"
                >
                  Login
                </Button>
                <div className="hidden md:block">
                  <ThemeToggle />
                </div>
              </>
            )}

            <button
              onClick={() => setIsMenuOpen((v) => !v)}
              className="md:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Equal className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {isMenuOpen && (
        <div className="fixed top-14 left-0 z-50 h-[calc(100vh-56px)] w-full bg-background md:hidden">
          <Container className="h-full">
            <nav className="flex h-full flex-col gap-3 pt-8">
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
              {/* <Link
                href="#pricing"
                onClick={(e) => scrollToSection(e, "pricing")}
                className="text-[16px] hover:opacity-70"
              >
                Pricing
              </Link> */}
              <Link
                href="#faqs"
                onClick={(e) => scrollToSection(e, "faqs")}
                className="text-[16px] hover:opacity-70"
              >
                FAQs
              </Link>

              <div className="pt-4">
                <ThemeToggle />
              </div>
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}
