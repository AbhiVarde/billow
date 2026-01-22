"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { toast } from "sonner";
import { Query } from "appwrite";

function LoginContent() {
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Check if user just came back from OAuth
    const hasOAuthParams =
      searchParams.toString().includes("userId") ||
      searchParams.toString().includes("secret");

    if (hasOAuthParams) {
      toast.info("Completing sign in...", { duration: 2000 });
      // On mobile, wait longer for cookies to be set
      const delay = 3000;
      setTimeout(() => {
        checkAuthAndRedirect();
      }, delay);
    } else {
      // Regular check with no delay
      checkAuthAndRedirect();
    }
  }, [searchParams]);

  const checkAuthAndRedirect = async () => {
    try {
      toast.loading("Checking authentication...", { id: "auth-check" });

      const userData = await account.get();

      toast.success("Authenticated! Loading profile...", { id: "auth-check" });

      const userDocs = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.USERS,
        [Query.equal("userId", userData.$id)],
      );

      if (
        userDocs.documents.length === 0 ||
        !userDocs.documents[0].isBusinessSetupComplete
      ) {
        toast.success("Redirecting to setup...", { id: "auth-check" });
        router.push("/setup");
      } else {
        toast.success("Welcome back!", { id: "auth-check" });
        router.push("/dashboard");
      }
    } catch (error) {
      console.log("User not authenticated", error);
      toast.error("Session not found - Cookie blocked?", {
        id: "auth-check",
        description: error.message,
        duration: 5000,
      });
      setChecking(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    toast.loading("Connecting to Google...");

    try {
      const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/login`;
      const failureUrl = `${process.env.NEXT_PUBLIC_APP_URL}/login`;

      await account.createOAuth2Session("google", successUrl, failureUrl);
    } catch (err) {
      console.error("Google login error:", err);
      toast.error("Login failed", {
        description: err?.message || "Please try again",
      });
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 pt-14">
        <section className="w-full min-h-[calc(100vh-56px-56px)] flex items-center justify-center py-16">
          <Container>
            <div className="max-w-96 mx-auto">
              <div className="bg-card rounded-lg p-8">
                <div className="mb-8">
                  <h1 className="text-[22px] font-medium tracking-tight">
                    Welcome to Billow
                  </h1>
                  <p className="mt-2 text-[14px] text-muted-foreground">
                    Sign in to create GST invoices easily.
                  </p>
                </div>

                <Button
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="
                    w-full
                    h-10
                    rounded-full
                    text-[14px]
                    bg-background
                    text-foreground
                    border
                    hover:bg-muted
                    flex
                    items-center
                    justify-center
                    gap-3
                    cursor-pointer
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                  >
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  {loading ? "Redirecting..." : "Continue with Google"}
                </Button>

                <p className="mt-3 text-center text-[12px] text-muted-foreground">
                  No passwords. Your data stays secure.
                </p>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-[14px] text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
