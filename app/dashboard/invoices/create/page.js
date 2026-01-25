"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { Query, ID } from "appwrite";
import { useAuth } from "@/contexts/auth-context";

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Trash2, AlertCircle, ArrowLeft } from "lucide-react";
import { GST_STATE_CODES, PLAN_LIMITS } from "@/app/contants";
import { toast } from "sonner";

export default function CreateInvoicePage() {
  const { user, userDoc, loading: authLoading } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [discountType, setDiscountType] = useState("PERCENT");
  const [discountValue, setDiscountValue] = useState(0);

  const BUSINESS_STATE = userDoc?.state;

  console.log("USER DOC:", BUSINESS_STATE);

  useEffect(() => {
    if (authLoading) return;

    if (user) {
      loadData();
    } else {
      router.replace("/login");
    }
  }, [user, userDoc, authLoading, router]);

  const loadData = async () => {
    if (!user) return;

    try {
      const [customersRes, productsRes, invoicesRes] = await Promise.all([
        databases.listDocuments(DATABASE_ID, COLLECTIONS.CUSTOMERS, [
          Query.equal("userId", user.$id),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.PRODUCTS, [
          Query.equal("userId", user.$id),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.INVOICES, [
          Query.equal("userId", user.$id),
        ]),
      ]);

      setCustomers(customersRes.documents);
      setProducts(productsRes.documents);
      setInvoices(invoicesRes.documents);

      if (customersRes.documents.length > 0) {
        setSelectedCustomerId(customersRes.documents[0].$id);
      }

      const isPro = userDoc?.isPro || false;
      const limits = isPro ? PLAN_LIMITS.PRO : PLAN_LIMITS.FREE;

      if (invoicesRes.documents.length >= limits.invoices) {
        toast.error(
          `${isPro ? "Pro" : "Free"} plan limit reached: ${limits.invoices} invoices`,
          {
            description: isPro
              ? "You've reached your plan limit"
              : "Upgrade to Pro for up to 50 invoices per month",
          },
        );
        router.push("/dashboard");
        return;
      }
    } catch (err) {
      console.error("Error loading data:", err);
      router.replace("/");
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    if (!selectedProductId) {
      toast.error("Please select a product");
      return;
    }

    const qty = parseInt(quantity) || 1;
    if (qty <= 0) {
      toast.error("Quantity must be greater than 0");
      return;
    }

    const product = products.find((p) => p.$id === selectedProductId);
    if (!product) return;

    const existingIndex = invoiceItems.findIndex(
      (item) => item.productId === selectedProductId,
    );

    if (existingIndex !== -1) {
      const updated = [...invoiceItems];
      updated[existingIndex].quantity += qty;
      updated[existingIndex].total =
        updated[existingIndex].quantity * updated[existingIndex].price;
      setInvoiceItems(updated);
      toast.success("Quantity updated");
    } else {
      const newItem = {
        productId: product.$id,
        name: product.name,
        hsn: product.hsn || "",
        price: product.price,
        gstRate: product.gstRate,
        quantity: qty,
        total: product.price * qty,
      };
      setInvoiceItems([...invoiceItems, newItem]);
      toast.success("Product added");
    }

    setQuantity("1");
  };

  const handleRemoveProduct = (productId) => {
    setInvoiceItems(
      invoiceItems.filter((item) => item.productId !== productId),
    );
    toast.success("Product removed");
  };

  const handleUpdateQuantity = (productId, newQty) => {
    const qty = parseInt(newQty) || 1;
    if (qty <= 0) return;

    const updated = invoiceItems.map((item) => {
      if (item.productId === productId) {
        return {
          ...item,
          quantity: qty,
          total: item.price * qty,
        };
      }
      return item;
    });
    setInvoiceItems(updated);
  };

  const calculateTotals = () => {
    const selectedCustomer = customers.find(
      (c) => c.$id === selectedCustomerId,
    );
    const customerState = selectedCustomer?.state || "";
    const isSameState = BUSINESS_STATE === customerState;

    console.log(
      "Calculating totals. Business State:",
      BUSINESS_STATE,
      "Customer State:",
      customerState,
      "isSameState:",
      isSameState,
    );

    const itemsTotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);

    // Calculate GST
    const totalGst = invoiceItems.reduce(
      (sum, item) => sum + (item.total * item.gstRate) / 100,
      0,
    );

    // For same state: split GST into CGST and SGST
    const cgst = isSameState ? totalGst / 2 : 0;
    const sgst = isSameState ? totalGst / 2 : 0;

    // For different state: use IGST
    const igst = !isSameState ? totalGst : 0;

    // Clamp discount value
    const maxDiscount = discountType === "PERCENT" ? 100 : itemsTotal;
    const clampedDiscount = Math.min(Math.max(discountValue, 0), maxDiscount);

    // Discount amount
    const discountAmount =
      discountType === "PERCENT"
        ? (itemsTotal * clampedDiscount) / 100
        : clampedDiscount;

    // Total after applying discount
    const total = itemsTotal + totalGst - discountAmount;

    return {
      subtotal: itemsTotal,
      gstAmount: totalGst,
      cgst,
      sgst,
      igst,
      isSameState,
      total,
      discountAmount,
    };
  };

  function generateInvoiceNumber({
    prefix = "BIL",
    sequence,
    date = new Date(),
  } = {}) {
    if (!Number.isInteger(sequence) || sequence <= 0) {
      throw new Error("Valid sequence number is required");
    }

    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    const fy =
      month >= 4
        ? `${String(year).slice(-2)}-${String(year + 1).slice(-2)}`
        : `${String(year - 1).slice(-2)}-${String(year).slice(-2)}`;

    return `${prefix}/${fy}/${String(sequence).padStart(3, "0")}`;
  }

  const handleCreateInvoice = async () => {
    if (!selectedCustomerId) {
      toast.error("Please select a customer");
      return;
    }

    if (invoiceItems.length === 0) {
      toast.error("Please add at least one product");
      return;
    }

    const isPro = userDoc?.isPro || false;
    const limits = isPro ? PLAN_LIMITS.PRO : PLAN_LIMITS.FREE;

    if (invoices.length >= limits.invoices) {
      toast.error(
        `${isPro ? "Pro" : "Free"} plan limit: ${limits.invoices} invoices per month`,
        {
          description: isPro
            ? "You've reached your plan limit"
            : "Upgrade to Pro for up to 50 invoices per month",
        },
      );
      return;
    }

    setCreating(true);

    // Validation checks
    if (!userDoc?.businessName || !userDoc?.gstin || !userDoc?.state) {
      toast.error("Complete your business profile first");
      setCreating(false);
      return;
    }

    const selectedCustomer = customers.find(
      (c) => c.$id === selectedCustomerId,
    );
    if (!selectedCustomer?.name || !selectedCustomer?.state) {
      toast.error("Customer details incomplete");
      setCreating(false);
      return;
    }

    const hasInvalidItems = invoiceItems.some(
      (item) => !item.name || item.quantity <= 0 || item.gstRate == null,
    );
    if (hasInvalidItems) {
      toast.error("Product details incomplete");
      setCreating(false);
      return;
    }

    try {
      const { subtotal, gstAmount, cgst, sgst, igst, total, discountAmount } =
        calculateTotals();

      if (total <= 0 || subtotal <= 0) {
        toast.error("Invalid invoice amount");
        setCreating(false);
        return;
      }

      const invoiceNumber = generateInvoiceNumber({
        sequence: invoices.length + 1,
      });

      const invoice = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.INVOICES,
        ID.unique(),
        {
          userId: user.$id,
          invoiceNumber,
          customerId: selectedCustomerId,
          subtotal,
          gstAmount,
          cgst,
          sgst,
          igst,
          totalAmount: total,
          discountType,
          discountValue,
          discountAmount,
        },
      );

      await Promise.all(
        invoiceItems.map((item) =>
          databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.INVOICE_ITEMS,
            ID.unique(),
            {
              invoiceId: invoice.$id,
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              gstRate: item.gstRate,
              total: item.total,
            },
          ),
        ),
      );

      toast.success("Invoice created successfully!");
      router.push(`/dashboard/invoices/${invoice.$id}`);
    } catch (err) {
      console.error("Error creating invoice:", err);
      toast.error("Failed to create invoice", { description: err.message });
    } finally {
      setCreating(false);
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

  const {
    subtotal,
    gstAmount,
    cgst,
    sgst,
    igst,
    isSameState,
    total,
    discountAmount,
  } = calculateTotals();
  const selectedCustomer = customers.find((c) => c.$id === selectedCustomerId);
  const maxDiscount =
    discountType === "PERCENT"
      ? 100
      : invoiceItems.reduce((sum, i) => sum + i.total, 0);

  const isPro = userDoc?.isPro || false;
  const limits = isPro ? PLAN_LIMITS.PRO : PLAN_LIMITS.FREE;
  const canCreateInvoice = invoices.length < limits.invoices;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-14">
        <section className="py-8">
          <Container>
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-3">
                <Button
                  variant="ghost"
                  onClick={() => router.push("/dashboard")}
                  className="gap-2 self-start sm:order-2 shrink-0 -ml-2 sm:-ml-3 text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </Button>

                <h1 className="text-[20px] sm:text-[24px] font-medium tracking-tight text-left sm:order-1">
                  Create GST Invoice
                </h1>
              </div>

              <p className="text-[13px] text-muted-foreground text-left">
                Select customer and add products to generate invoice (
                {invoices.length}/{limits.invoices} invoices used)
              </p>
            </div>

            {!canCreateInvoice && (
              <Alert className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  You've reached the invoice limit ({invoices.length}/
                  {limits.invoices}) for the {isPro ? "Pro" : "Free"} plan.{" "}
                  {!isPro && (
                    <>
                      <a href="/#pricing" className="underline font-medium">
                        Upgrade to Pro
                      </a>{" "}
                      to create up to 50 invoices per month.
                    </>
                  )}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6 min-w-0">
                <div className="bg-card rounded-lg p-6 space-y-4">
                  <div className="space-y-2">
                    <Label>Select Customer</Label>
                    <Select
                      value={selectedCustomerId}
                      onValueChange={setSelectedCustomerId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.$id} value={customer.$id}>
                            {customer.name}{" "}
                            {customer.gstin ? `(${customer.gstin})` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedCustomer && (
                    <div className="p-4 rounded-md bg-muted/50 text-sm space-y-1">
                      <p className="font-medium text-foreground">
                        {selectedCustomer.name}
                      </p>

                      <p className="text-muted-foreground leading-relaxed">
                        {selectedCustomer.address}
                      </p>

                      <div className="pt-2 space-y-0.5">
                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">
                            GSTIN:
                          </span>{" "}
                          {selectedCustomer.gstin || "Unregistered"}
                        </p>

                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">
                            PAN:
                          </span>{" "}
                          {selectedCustomer.pan || "N/A"}
                        </p>

                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">
                            State:
                          </span>{" "}
                          {selectedCustomer.state || "N/A"}
                        </p>

                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">
                            Code:
                          </span>{" "}
                          {GST_STATE_CODES[selectedCustomer.state] || "N/A"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-card rounded-lg p-6 space-y-4">
                  <h3 className="font-medium">Add Products</h3>

                  <div className="grid grid-cols-[1fr,auto,auto] gap-3 items-end">
                    <div className="space-y-2">
                      <Label>Product</Label>
                      <Select
                        value={selectedProductId}
                        onValueChange={setSelectedProductId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.$id} value={product.$id}>
                              {product.name} - ₹{product.price} (
                              {product.gstRate}% GST)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Qty</Label>
                      <Input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-20"
                      />
                    </div>

                    <Button onClick={handleAddProduct}>Add</Button>
                  </div>

                  {invoiceItems.length > 0 && (
                    <div className="bg-card rounded-lg overflow-x-auto mt-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>HSN</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-center">Qty</TableHead>
                            <TableHead className="text-right">GST %</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="w-10"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {invoiceItems.map((item) => (
                            <TableRow key={item.productId}>
                              <TableCell className="font-medium">
                                {item.name}
                              </TableCell>
                              <TableCell>{item.hsn || "-"}</TableCell>
                              <TableCell className="text-right">
                                ₹{item.price.toFixed(2)}
                              </TableCell>
                              <TableCell className="text-center">
                                <Input
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    handleUpdateQuantity(
                                      item.productId,
                                      e.target.value,
                                    )
                                  }
                                  className="w-14 h-8 text-center mx-auto min-w-0"
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                {item.gstRate}%
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                ₹{item.total.toFixed(2)}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    handleRemoveProduct(item.productId)
                                  }
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-card rounded-lg p-6 space-y-4 sticky top-20">
                  <h3 className="font-medium">Invoice Summary</h3>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Taxable Value
                      </span>
                      <span>₹{subtotal.toFixed(2)}</span>
                    </div>

                    {invoiceItems.length > 0 && (
                      <>
                        {isSameState ? (
                          <>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                CGST (
                                {(
                                  invoiceItems.reduce(
                                    (sum, item) => sum + item.gstRate,
                                    0,
                                  ) /
                                  invoiceItems.length /
                                  2
                                ).toFixed(1)}
                                %)
                              </span>
                              <span>₹{cgst.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                SGST (
                                {(
                                  invoiceItems.reduce(
                                    (sum, item) => sum + item.gstRate,
                                    0,
                                  ) /
                                  invoiceItems.length /
                                  2
                                ).toFixed(1)}
                                %)
                              </span>
                              <span>₹{sgst.toFixed(2)}</span>
                            </div>
                          </>
                        ) : (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">
                              IGST (
                              {(
                                invoiceItems.reduce(
                                  (sum, item) => sum + item.gstRate,
                                  0,
                                ) / invoiceItems.length
                              ).toFixed(1)}
                              %)
                            </span>
                            <span>₹{igst.toFixed(2)}</span>
                          </div>
                        )}

                        <div className="flex justify-between font-medium">
                          <span className="text-muted-foreground">
                            Total GST
                          </span>
                          <span>₹{gstAmount.toFixed(2)}</span>
                        </div>
                      </>
                    )}

                    {invoiceItems.length > 0 && (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs text-muted-foreground">
                          Discount on invoice
                        </span>

                        <div className="flex gap-2">
                          <Select
                            value={discountType}
                            onValueChange={setDiscountType}
                          >
                            <SelectTrigger className="w-22.5 h-8! text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PERCENT">%</SelectItem>
                              <SelectItem value="FLAT">₹</SelectItem>
                            </SelectContent>
                          </Select>

                          <Input
                            type="number"
                            min={0}
                            max={maxDiscount}
                            value={discountValue === 0 ? "" : discountValue}
                            onChange={(e) => {
                              const raw = Number(e.target.value);
                              if (isNaN(raw)) return;

                              const clamped = Math.min(
                                Math.max(raw, 0),
                                maxDiscount,
                              );
                              setDiscountValue(clamped);
                            }}
                            className="h-8 text-xs"
                            placeholder={
                              discountType === "PERCENT" ? "0–100" : "0"
                            }
                          />
                        </div>
                      </div>
                    )}

                    {discountAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Discount
                          {discountType === "PERCENT"
                            ? ` (${discountValue}%)`
                            : ""}
                        </span>
                        <span className="text-destructive">
                          −₹{discountAmount.toFixed(2)}
                        </span>
                      </div>
                    )}

                    <div className="border-t-[0.5px] pt-3 flex justify-between font-medium text-base">
                      <span>Grand Total</span>
                      <span>₹{total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="pt-4 space-y-3">
                    <Button
                      onClick={handleCreateInvoice}
                      disabled={
                        creating ||
                        invoiceItems.length === 0 ||
                        !canCreateInvoice
                      }
                      className="w-full"
                    >
                      {creating ? "Creating..." : "Create Invoice"}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => router.push("/dashboard")}
                      className="w-full"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </div>
  );
}
