"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Query } from "appwrite";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await account.get();
      setUser(userData);

      const userDocs = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.USERS,
        [Query.equal("userId", userData.$id)],
      );

      if (userDocs.documents.length > 0) {
        setUserDoc(userDocs.documents[0]);
      }
    } catch (err) {
      console.error("Error loading user data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} />

      <main className="flex-1 pt-14">
        <section className="py-16">
          <Container>
            <h2 className="text-[24px] font-medium tracking-tight mb-2">
              Welcome, {userDoc?.businessName || user?.name}!
            </h2>

            <p className="text-[14px] text-muted-foreground mb-8">
              GSTIN: {userDoc?.gstin}
            </p>

            <div className="bg-card rounded-lg p-8 flex flex-col items-start gap-3">
              <p className="text-[14px] text-muted-foreground">
                You don’t have any invoices yet
              </p>

              <Button
                onClick={() => router.push("/dashboard/invoices/create")}
                className="
                  h-8
                  px-5
                  rounded-full
                  text-[13px]
                  bg-primary
                  text-primary-foreground
                  hover:bg-primary/90
                  cursor-pointer
                "
              >
                Create your first GST Invoice
              </Button>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
