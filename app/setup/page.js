"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ID } from "appwrite";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const BUSINESS_TYPES = [
  "Sole Proprietorship",
  "Partnership",
  "Limited Liability Partnership (LLP)",
  "Private Limited Company",
  "Public Limited Company",
  "Other",
];

export default function SetupPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    businessName: "",
    gstin: "",
    state: "",
    businessType: "",
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await account.get();
      setUser(userData);
    } catch (err) {
      console.error("Error loading user:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.businessName ||
      !formData.gstin ||
      !formData.state ||
      !formData.businessType
    ) {
      toast.error("Please fill all fields");
      return;
    }

    setSaving(true);
    try {
      await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.USERS,
        ID.unique(),
        {
          userId: user.$id,
          email: user.email,
          name: user.name,
          businessName: formData.businessName,
          gstin: formData.gstin,
          state: formData.state,
          businessType: formData.businessType,
          isBusinessSetupComplete: true,
        },
      );

      toast.success("Business setup completed!");
      router.push("/dashboard");
    } catch (err) {
      toast.error("Failed to save business details", {
        description: err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const inputClass =
    "bg-background! placeholder:text-muted-foreground! focus-visible:ring-0 focus-visible:ring-offset-0";

  const selectTriggerClass =
    "w-full h-9 bg-background! data-placeholder:text-muted-foreground! focus:ring-0 focus:ring-offset-0";

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} />

      <main className="flex-1 pt-14">
        <section className="py-16">
          <Container className="max-w-xl">
            <h1 className="text-[22px] font-medium mb-1">Business Setup</h1>

            <p className="text-[14px] text-muted-foreground mb-8">
              Complete your business details to start creating invoices
            </p>

            <form
              onSubmit={handleSubmit}
              className="bg-card rounded-lg p-6 space-y-4"
            >
              <div className="space-y-1.5">
                <Label className="text-[13px]">Business Name</Label>
                <Input
                  className={inputClass}
                  placeholder="Enter your business name"
                  value={formData.businessName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      businessName: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[13px]">GSTIN</Label>
                <Input
                  className={inputClass}
                  placeholder="Enter 15-digit GSTIN"
                  value={formData.gstin}
                  maxLength={15}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gstin: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[13px]">State</Label>
                <Select
                  value={formData.state}
                  onValueChange={(value) =>
                    setFormData({ ...formData, state: value })
                  }
                >
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Select your state" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map((state) => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[13px]">Business Type</Label>
                <Select
                  value={formData.businessType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, businessType: value })
                  }
                >
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" disabled={saving} className="w-full h-9">
                {saving ? "Saving..." : "Save & Continue"}
              </Button>
            </form>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
