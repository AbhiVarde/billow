"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Equal,
  X,
  LogOut,
  User,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/container";
import { account } from "@/lib/appwrite";
import { useAuth } from "@/contexts/auth-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, userDoc, loading, setUser, setUserDoc } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const isDashboardPage = pathname === "/dashboard";
  const isSetupPage = pathname === "/setup";

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      try {
        await account.deleteSession("current");
      } catch {
        await account.deleteSessions();
      }

      setUser?.(null);
      setUserDoc?.(null);
      toast.success("Logged out successfully");

      router.push("/");
    } catch (error) {
      setUser(null);
      setUserDoc(null);
      router.push("/");

      toast.error("Session ended", {
        description: "You have been logged out",
      });
    } finally {
      setIsLoggingOut(false);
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

  const showAuthUI = !loading;

  return (
    <header className="fixed top-0 left-0 z-50 w-full bg-background">
      <Container>
        <div className="flex h-14 items-center justify-between">
          <Link
            href="/"
            onClick={handleLogoClick}
            className="text-[17px] font-medium tracking-tight transition-opacity hover:opacity-80"
          >
            Billow
          </Link>

          <nav className="hidden items-center gap-4 md:flex">
            {[
              ["features", "Features"],
              ["how-it-works", "How it works"],
              // ["pricing", "Pricing"],
              ["faqs", "FAQs"],
            ].map(([id, label]) => (
              <Link
                key={id}
                href={`#${id}`}
                onClick={(e) => scrollToSection(e, id)}
                className="text-[15px] transition-opacity hover:opacity-70"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {showAuthUI && (
              <>
                {user ? (
                  <>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          disabled={isLoggingOut}
                          className="flex items-center gap-1 transition hover:opacity-80
                            [&[data-state=open]_svg]:rotate-180"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground">
                            {getInitials(user)}
                          </div>
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200" />
                        </button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-48">
                        {!isSetupPage && (
                          <DropdownMenuItem
                            onClick={() => router.push("/setup")}
                            disabled={isLoggingOut}
                            className="cursor-pointer"
                          >
                            <User className="mr-2 h-4 w-4" />
                            <span className="text-[13px]">
                              Business Profile
                            </span>
                          </DropdownMenuItem>
                        )}

                        {!isDashboardPage &&
                          userDoc?.isBusinessSetupComplete && (
                            <DropdownMenuItem
                              onClick={() => router.push("/dashboard")}
                              disabled={isLoggingOut}
                              className="cursor-pointer"
                            >
                              <LayoutDashboard className="mr-2 h-4 w-4" />
                              <span className="text-[13px]">Dashboard</span>
                            </DropdownMenuItem>
                          )}

                        <DropdownMenuItem
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="cursor-pointer text-destructive focus:text-destructive"
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          <span className="text-[13px]">
                            {isLoggingOut ? "Logging out..." : "Logout"}
                          </span>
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
              </>
            )}

            <button
              aria-label="Toggle menu"
              onClick={() => setIsMenuOpen((v) => !v)}
              className="cursor-pointer md:hidden"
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
              {[
                ["features", "Features"],
                ["how-it-works", "How it works"],
                // ["pricing", "Pricing"],
                ["faqs", "FAQs"],
              ].map(([id, label]) => (
                <Link
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => scrollToSection(e, id)}
                  className="text-[16px] hover:opacity-70"
                >
                  {label}
                </Link>
              ))}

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
