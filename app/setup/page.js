"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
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
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ID, Query } from "appwrite";
import { BUSINESS_TYPES, INDIAN_STATES } from "@/app/contants";
import { ArrowLeft, Pencil } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

export default function SetupPage() {
  const { user, userDoc, refreshAuth, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [businessData, setBusinessData] = useState(null);
  const [documentId, setDocumentId] = useState(null);
  const router = useRouter();

  const [formData, setFormData] = useState({
    businessName: "",
    gstin: "",
    state: "",
    businessType: "",
    pan: "",
    address: "",
    phone: "",
    bankName: "",
    bankIfsc: "",
    bankAccountNo: "",
  });

  useEffect(() => {
    if (authLoading) return;

    if (user) {
      loadBusinessData(user.$id);
    } else {
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  const loadBusinessData = async (userId) => {
    setLoading(true);
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.USERS,
        [Query.equal("userId", userId)],
      );

      if (response.documents.length > 0) {
        const data = response.documents[0];
        setBusinessData(data);
        setDocumentId(data.$id);
        setFormData({
          businessName: data.businessName || "",
          gstin: data.gstin || "",
          state: data.state || "",
          businessType: data.businessType || "",
          pan: data.pan || "",
          address: data.address || "",
          phone: data.phone || "",
          bankName: data.bankName || "",
          bankIfsc: data.bankIfsc || "",
          bankAccountNo: data.bankAccountNo || "",
        });
      } else {
        setIsEditing(true);
      }
    } catch (err) {
      console.error("Error loading business data:", err);
      setIsEditing(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      "businessName",
      "gstin",
      "state",
      "businessType",
      "pan",
      "address",
      "phone",
      "bankName",
      "bankIfsc",
      "bankAccountNo",
    ];

    const hasEmptyFields = requiredFields.some(
      (field) => !formData[field]?.trim(),
    );

    if (hasEmptyFields) {
      toast.error("Please fill all required fields");
      return;
    }

    setSaving(true);
    try {
      const dataToSave = {
        userId: user.$id,
        email: user.email,
        name: user.name,
        businessName: formData.businessName.trim(),
        gstin: formData.gstin.trim(),
        state: formData.state,
        businessType: formData.businessType,
        pan: formData.pan.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        bankName: formData.bankName.trim(),
        bankIfsc: formData.bankIfsc.trim(),
        bankAccountNo: formData.bankAccountNo.trim(),
        isBusinessSetupComplete: true,
      };

      if (documentId) {
        await databases.updateDocument(
          DATABASE_ID,
          COLLECTIONS.USERS,
          documentId,
          dataToSave,
        );
        toast.success("Business details updated!");
      } else {
        await databases.createDocument(
          DATABASE_ID,
          COLLECTIONS.USERS,
          ID.unique(),
          dataToSave,
        );
        toast.success("Business setup completed!");
      }

      await refreshAuth();

      setIsEditing(false);

      if (!businessData) {
        setTimeout(() => {
          router.push("/dashboard");
        }, 150);
      }
    } catch (err) {
      toast.error("Failed to save business details", {
        description: err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 pt-14">
        <section className="py-8">
          <Container>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
              {businessData && userDoc?.isBusinessSetupComplete && (
                <Button
                  variant="ghost"
                  onClick={() => router.push("/dashboard")}
                  className="gap-2 h-8 self-start sm:hidden"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </Button>
              )}

              <div className="flex items-center justify-between sm:flex-1">
                <h1 className="text-[22px] font-medium">
                  {businessData ? "Business Profile" : "Business Setup"}
                </h1>

                {businessData && !isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="h-8 gap-1.5 sm:hidden"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="text-[14px]">Edit</span>
                  </Button>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-2">
                {businessData && userDoc?.isBusinessSetupComplete && (
                  <Button
                    variant="ghost"
                    onClick={() => router.push("/dashboard")}
                    className="gap-2 h-8"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                  </Button>
                )}

                {businessData && !isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="h-8 gap-1.5"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span className="text-[14px]">Edit</span>
                  </Button>
                )}
              </div>
            </div>

            <p className="text-[14px] text-muted-foreground mb-8">
              {businessData && !isEditing
                ? "Your business details"
                : "Complete your business details to start creating invoices"}
            </p>

            {businessData && !isEditing ? (
              <div className="bg-card rounded-lg p-6 space-y-5">
                <div className="space-y-1">
                  <p className="text-[12px] text-muted-foreground">
                    Business Name
                  </p>
                  <p className="text-[14px]">{businessData.businessName}</p>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-1">
                    <p className="text-[12px] text-muted-foreground">GSTIN</p>
                    <p className="text-[14px]">{businessData.gstin}</p>
                  </div>
                  {businessData.pan && (
                    <div className="space-y-1">
                      <p className="text-[12px] text-muted-foreground">PAN</p>
                      <p className="text-[14px]">{businessData.pan}</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-1">
                    <p className="text-[12px] text-muted-foreground">State</p>
                    <p className="text-[14px]">{businessData.state}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[12px] text-muted-foreground">
                      Business Type
                    </p>
                    <p className="text-[14px]">{businessData.businessType}</p>
                  </div>
                </div>

                {businessData.address && (
                  <div className="space-y-1">
                    <p className="text-[12px] text-muted-foreground">Address</p>
                    <p className="text-[14px] whitespace-pre-line">
                      {businessData.address}
                    </p>
                  </div>
                )}

                {businessData.phone && (
                  <div className="space-y-1">
                    <p className="text-[12px] text-muted-foreground">Phone</p>
                    <p className="text-[14px]">+91 {businessData.phone}</p>
                  </div>
                )}

                {(businessData.bankName ||
                  businessData.bankIfsc ||
                  businessData.bankAccountNo) && (
                  <>
                    <Separator className="my-6" />
                    <div className="space-y-5">
                      <p className="text-[13px] font-medium">Banking Details</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {businessData.bankName && (
                          <div className="space-y-1">
                            <p className="text-[12px] text-muted-foreground">
                              Bank Name
                            </p>
                            <p className="text-[14px]">
                              {businessData.bankName}
                            </p>
                          </div>
                        )}
                        {businessData.bankIfsc && (
                          <div className="space-y-1">
                            <p className="text-[12px] text-muted-foreground">
                              IFSC Code
                            </p>
                            <p className="text-[14px]">
                              {businessData.bankIfsc}
                            </p>
                          </div>
                        )}
                        {businessData.bankAccountNo && (
                          <div className="space-y-1">
                            <p className="text-[12px] text-muted-foreground">
                              Account Number
                            </p>
                            <p className="text-[14px]">
                              {businessData.bankAccountNo}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-[13px]">Business Name</Label>
                    <Input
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
                    <Label className="text-[13px]">PAN</Label>
                    <Input
                      placeholder="Enter 10-digit PAN"
                      value={formData.pan}
                      maxLength={10}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          pan: e.target.value.toUpperCase(),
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
                      <SelectTrigger>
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
                      <SelectTrigger>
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

                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-[13px]">Address</Label>
                    <Textarea
                      placeholder="Enter your business address"
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      rows={3}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[13px]">Phone</Label>
                    <div className="flex gap-2">
                      <div className="flex items-center justify-center w-16 h-9 bg-muted rounded-md text-[14px] text-muted-foreground">
                        +91
                      </div>
                      <Input
                        type="tel"
                        placeholder="Enter 10-digit phone number"
                        value={formData.phone}
                        maxLength={10}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          setFormData({ ...formData, phone: value });
                        }}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-4 space-y-1.5">
                    <p className="text-[13px] font-medium">Banking Details</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="space-y-1.5">
                        <Label className="text-[13px]">Bank Name</Label>
                        <Input
                          placeholder="Enter bank name"
                          value={formData.bankName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              bankName: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-[13px]">Bank IFSC</Label>
                        <Input
                          placeholder="Enter 11-digit IFSC code"
                          value={formData.bankIfsc}
                          maxLength={11}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              bankIfsc: e.target.value.toUpperCase(),
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-[13px]">
                          Bank Account Number
                        </Label>
                        <Input
                          placeholder="Enter bank account number"
                          value={formData.bankAccountNo}
                          maxLength={20}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              bankAccountNo: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-8">
                  {businessData && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      className="sm:flex-1 h-9"
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    disabled={saving}
                    className={`h-9 ${businessData ? "sm:flex-1" : "w-full"}`}
                  >
                    {saving
                      ? "Saving..."
                      : businessData
                        ? "Update"
                        : "Save & Continue"}
                  </Button>
                </div>
              </form>
            )}
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
