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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Query, ID } from "appwrite";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

export default function CreateInvoicePage() {
  const [user, setUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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

      const [customersRes, productsRes] = await Promise.all([
        databases.listDocuments(DATABASE_ID, COLLECTIONS.CUSTOMERS, [
          Query.equal("userId", userData.$id),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.PRODUCTS, [
          Query.equal("userId", userData.$id),
        ]),
      ]);

      setCustomers(customersRes.documents);
      setProducts(productsRes.documents);

      if (customersRes.documents.length > 0) {
        setSelectedCustomerId(customersRes.documents[0].$id);
      }
    } catch (err) {
      console.error("Error loading data:", err);
      toast.error("Failed to load data");
      router.push("/dashboard");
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
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    const gstAmount = invoiceItems.reduce(
      (sum, item) => sum + item.total * (item.gstRate / 100),
      0,
    );
    const total = subtotal + gstAmount;
    return { subtotal, gstAmount, total };
  };

  const generateInvoiceNumber = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `INV-${timestamp}-${random}`;
  };

  const handleCreateInvoice = async () => {
    if (!selectedCustomerId) {
      toast.error("Please select a customer");
      return;
    }

    if (invoiceItems.length === 0) {
      toast.error("Please add at least one product");
      return;
    }

    setCreating(true);
    try {
      const { subtotal, gstAmount, total } = calculateTotals();
      const invoiceNumber = generateInvoiceNumber();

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
          totalAmount: total,
          status: "Paid",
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const { subtotal, gstAmount, total } = calculateTotals();
  const selectedCustomer = customers.find((c) => c.$id === selectedCustomerId);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} />
      <main className="flex-1 pt-14">
        <section className="py-8">
          <Container>
            <div className="mb-6">
              <h1 className="text-[24px] font-medium tracking-tight">
                Create GST Invoice
              </h1>
              <p className="text-[13px] text-muted-foreground">
                Select customer and add products to generate invoice
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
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
                    <div className="p-3 bg-muted/50 rounded-md text-sm">
                      <p className="font-medium">{selectedCustomer.name}</p>
                      <p className="text-muted-foreground">
                        GSTIN: {selectedCustomer.gstin || "Unregistered"}
                      </p>
                      <p className="text-muted-foreground">
                        State: {selectedCustomer.state}
                      </p>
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
                    <div className="border rounded-lg overflow-hidden mt-4">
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
                                  className="w-16 h-8 text-center mx-auto"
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
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total GST</span>
                      <span>₹{gstAmount.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between font-medium text-base">
                      <span>Total Amount</span>
                      <span>₹{total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="pt-4 space-y-3">
                    <Button
                      onClick={handleCreateInvoice}
                      disabled={creating || invoiceItems.length === 0}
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
