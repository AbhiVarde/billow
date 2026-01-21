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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Query, ID } from "appwrite";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";
import { INDIAN_STATES, PRODUCT_TYPES, PRODUCT_UNITS } from "@/app/contants";
import { Textarea } from "@/components/ui/textarea";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [customerDialog, setCustomerDialog] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    name: "",
    gstin: "",
    state: "",
    pan: "",
    phone: "",
    address: "",
  });

  const [productDialog, setProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: "",
    hsn: "",
    price: "",
    gstRate: "",
    unit: "",
    productType: "",
  });

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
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

      const [customersRes, productsRes, invoicesRes] = await Promise.all([
        databases.listDocuments(DATABASE_ID, COLLECTIONS.CUSTOMERS, [
          Query.equal("userId", userData.$id),
          Query.orderDesc("$createdAt"),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.PRODUCTS, [
          Query.equal("userId", userData.$id),
          Query.orderDesc("$createdAt"),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.INVOICES, [
          Query.equal("userId", userData.$id),
          Query.orderDesc("$createdAt"),
        ]),
      ]);

      setCustomers(customersRes.documents);
      setProducts(productsRes.documents);
      setInvoices(invoicesRes.documents);
    } catch (err) {
      console.error("Error loading data:", err);
      router.replace("/");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (type) => {
    const isCustomer = type === "customer";
    const form = isCustomer ? customerForm : productForm;
    const editing = isCustomer ? editingCustomer : editingProduct;
    const collection = isCustomer
      ? COLLECTIONS.CUSTOMERS
      : COLLECTIONS.PRODUCTS;

    if (isCustomer) {
      if (!form.name.trim() || !form.state.trim()) {
        toast.error("Name and State are required");
        return;
      }
    } else {
      if (
        !form.name.trim() ||
        !form.price ||
        !form.gstRate ||
        !form.unit ||
        !form.productType
      ) {
        toast.error("Name, Price, GST, Unit and Product Type are required");
        return;
      }
    }

    let data = isCustomer
      ? {
          name: form.name.trim(),
          gstin: form.gstin.trim(),
          state: form.state,
          pan: form.pan.trim().toUpperCase(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        }
      : {
          name: form.name.trim(),
          hsn: form.hsn.trim(),
          price: parseFloat(form.price),
          gstRate: parseFloat(form.gstRate),
          unit: form.unit,
          productType: form.productType,
        };

    if (!isCustomer && (isNaN(data.price) || isNaN(data.gstRate))) {
      toast.error("Price and GST must be valid numbers");
      return;
    }

    if (!editing) {
      data.userId = user.$id;
    }

    setSaving(true);
    try {
      if (editing) {
        await databases.updateDocument(
          DATABASE_ID,
          collection,
          editing.$id,
          data,
        );
        toast.success(`${isCustomer ? "Customer" : "Product"} updated`);
      } else {
        await databases.createDocument(
          DATABASE_ID,
          collection,
          ID.unique(),
          data,
        );
        toast.success(`${isCustomer ? "Customer" : "Product"} added`);
      }

      if (isCustomer) {
        setCustomerDialog(false);
        setEditingCustomer(null);
        setCustomerForm({ name: "", gstin: "", state: "" });
      } else {
        setProductDialog(false);
        setEditingProduct(null);
        setProductForm({ name: "", hsn: "", price: "", gstRate: "" });
      }

      loadAllData();
    } catch (err) {
      toast.error(`Failed to save ${isCustomer ? "customer" : "product"}`, {
        description: err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      await databases.deleteDocument(
        DATABASE_ID,
        deleteItem.collection,
        deleteItem.id,
      );
      toast.success(`${deleteItem.type} deleted`);
      setDeleteDialog(false);
      setDeleteItem(null);
      loadAllData();
    } catch (err) {
      toast.error("Failed to delete", { description: err.message });
    }
  };

  const openDeleteDialog = (id, collection, type) => {
    setDeleteItem({ id, collection, type });
    setDeleteDialog(true);
  };

  const handleCreateInvoice = () => {
    if (customers.length === 0) {
      toast.error("Please add at least one customer first");
      return;
    }
    if (products.length === 0) {
      toast.error("Please add at least one product first");
      return;
    }
    router.push("/dashboard/invoices/create");
  };

  const resetDialog = (type) => {
    if (type === "customer") {
      setEditingCustomer(null);
      setCustomerForm({
        name: "",
        gstin: "",
        state: "",
        pan: "",
        phone: "",
        address: "",
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        name: "",
        hsn: "",
        price: "",
        gstRate: "",
        unit: "",
        productType: "",
      });
    }
  };

  const renderFormDialog = (type) => {
    const isCustomer = type === "customer";
    const dialog = isCustomer ? customerDialog : productDialog;
    const setDialog = isCustomer ? setCustomerDialog : setProductDialog;
    const editing = isCustomer ? editingCustomer : editingProduct;
    const form = isCustomer ? customerForm : productForm;
    const setForm = isCustomer ? setCustomerForm : setProductForm;

    return (
      <Dialog
        open={dialog}
        onOpenChange={(open) => {
          setDialog(open);
          if (!open) resetDialog(type);
        }}
      >
        <DialogTrigger asChild>
          <Button size="sm">
            <Plus className="w-4 h-4" />
            Add {isCustomer ? "Customer" : "Product"}
          </Button>
        </DialogTrigger>
        <DialogContent key={editing?.$id || "new"}>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit" : "Add"} {isCustomer ? "Customer" : "Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>{isCustomer ? "Customer" : "Product/Service"} Name</Label>
              <Input
                value={form.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={
                  isCustomer ? "Enter customer name" : "e.g. Local Supplier"
                }
              />
            </div>

            {isCustomer ? (
              <>
                <div className="space-y-1.5">
                  <Label>GSTIN</Label>
                  <Input
                    value={form.gstin || ""}
                    onChange={(e) =>
                      setForm({ ...form, gstin: e.target.value.toUpperCase() })
                    }
                    placeholder="Enter GSTIN"
                    maxLength={15}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>PAN</Label>
                  <Input
                    value={form.pan || ""}
                    onChange={(e) =>
                      setForm({ ...form, pan: e.target.value.toUpperCase() })
                    }
                    placeholder="ABCDE1234F"
                    maxLength={10}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input
                    value={form.phone || ""}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="9876543210"
                    type="tel"
                    maxLength={15}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Address</Label>
                  <Textarea
                    placeholder="Full address (billing / shipping)"
                    value={form.address || ""}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>State</Label>
                  <Select
                    value={form.state}
                    onValueChange={(val) => setForm({ ...form, state: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select state" />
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
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label>HSN/SAC Code</Label>
                  <Input
                    value={form.hsn || ""}
                    onChange={(e) => setForm({ ...form, hsn: e.target.value })}
                    placeholder="e.g. 998314"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Unit</Label>
                    <Select
                      value={form.unit}
                      onValueChange={(val) => setForm({ ...form, unit: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCT_UNITS.map((u) => (
                          <SelectItem key={u} value={u}>
                            {u}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Product Type</Label>
                    <Select
                      value={form.productType}
                      onValueChange={(val) =>
                        setForm({ ...form, productType: val })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Goods / Services" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCT_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Price (₹)</Label>
                  <Input
                    type="number"
                    value={form.price || ""}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="Unit price"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>GST %</Label>
                  <Input
                    type="number"
                    value={form.gstRate || ""}
                    onChange={(e) =>
                      setForm({ ...form, gstRate: e.target.value })
                    }
                    placeholder="e.g. 18"
                  />
                </div>
              </>
            )}

            <Button
              onClick={() => handleSave(type)}
              disabled={saving}
              className="w-full"
            >
              {saving ? "Saving..." : editing ? "Update" : "Save"}{" "}
              {isCustomer ? "Customer" : "Product"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  const EmptyState = ({ message }) => (
    <div className="bg-card rounded-lg p-12 text-center">
      <p className="text-muted-foreground">{message}</p>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const hasData =
    customers.length > 0 || products.length > 0 || invoices.length > 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} />

      <main className="flex-1 pt-14">
        <section className="py-8">
          <Container>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[24px] font-medium tracking-tight">
                  Welcome, {userDoc?.businessName || user?.name}
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  GSTIN: {userDoc?.gstin}
                </p>
              </div>
              <Button onClick={handleCreateInvoice} className="h-9 px-4">
                <Plus className="w-4 h-4" />
                Create Invoice
              </Button>
            </div>

            {!hasData ? (
              <div className="bg-card rounded-lg p-12 text-center">
                <p className="text-muted-foreground mb-6">
                  Get started by adding customers and products
                </p>
                <div className="flex gap-3 justify-center">
                  {renderFormDialog("customer")}
                  {renderFormDialog("product")}
                </div>
              </div>
            ) : (
              <Tabs defaultValue="invoices" className="w-full">
                <TabsList>
                  <TabsTrigger value="invoices">
                    Invoices ({invoices.length})
                  </TabsTrigger>
                  <TabsTrigger value="customers">
                    Customers ({customers.length})
                  </TabsTrigger>
                  <TabsTrigger value="products">
                    Products ({products.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="invoices" className="mt-4">
                  {invoices.length === 0 ? (
                    <EmptyState message="No invoices yet" />
                  ) : (
                    <div className="bg-card rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Invoice No</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {invoices.map((invoice) => (
                            <TableRow key={invoice.$id}>
                              <TableCell className="font-medium">
                                {invoice.invoiceNumber}
                              </TableCell>
                              <TableCell>{invoice.customerId}</TableCell>
                              <TableCell>
                                {new Date(
                                  invoice.$createdAt,
                                ).toLocaleDateString("en-IN")}
                              </TableCell>
                              <TableCell className="text-right">
                                ₹{invoice.totalAmount.toFixed(2)}
                              </TableCell>
                              <TableCell>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                  {invoice.status || "Paid"}
                                </span>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    router.push(
                                      `/dashboard/invoices/${invoice.$id}`,
                                    )
                                  }
                                >
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="customers" className="mt-4">
                  <div className="flex justify-end mb-4">
                    {renderFormDialog("customer")}
                  </div>

                  {customers.length === 0 ? (
                    <EmptyState message="No customers yet. Add your first customer above." />
                  ) : (
                    <div className="bg-card rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>GSTIN</TableHead>
                            <TableHead>PAN</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>State</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {customers.map((customer) => (
                            <TableRow key={customer.$id}>
                              <TableCell className="font-medium">
                                {customer.name}
                              </TableCell>
                              <TableCell>{customer.gstin || "-"}</TableCell>
                              <TableCell>{customer.pan || "-"}</TableCell>
                              <TableCell>{customer.phone || "-"}</TableCell>
                              <TableCell>{customer.state}</TableCell>
                              <TableCell className="max-w-45 truncate">
                                {customer.address || "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setEditingCustomer(customer);
                                    setCustomerForm({
                                      name: customer.name || "",
                                      gstin: customer.gstin || "",
                                      pan: customer.pan || "",
                                      phone: customer.phone || "",
                                      address: customer.address || "",
                                      state: customer.state || "",
                                    });
                                    setCustomerDialog(true);
                                  }}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    openDeleteDialog(
                                      customer.$id,
                                      COLLECTIONS.CUSTOMERS,
                                      "Customer",
                                    )
                                  }
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="products" className="mt-4">
                  <div className="flex justify-end mb-4">
                    {renderFormDialog("product")}
                  </div>

                  {products.length === 0 ? (
                    <EmptyState message="No products yet. Add your first product above." />
                  ) : (
                    <div className="bg-card rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>HSN/SAC</TableHead>
                            <TableHead>Unit</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">GST %</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {products.map((product) => (
                            <TableRow key={product.$id}>
                              <TableCell className="font-medium">
                                {product.name}
                              </TableCell>
                              <TableCell>{product.hsn || "-"}</TableCell>
                              <TableCell>{product.unit || "-"}</TableCell>
                              <TableCell>
                                {product.productType || "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                ₹{product.price.toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right">
                                {product.gstRate}%
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setProductForm({
                                      name: product.name || "",
                                      hsn: product.hsn || "",
                                      price: product.price?.toString() || "",
                                      gstRate:
                                        product.gstRate?.toString() || "",
                                      unit: product.unit || "",
                                      productType: product.productType || "",
                                    });
                                    setProductDialog(true);
                                  }}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    openDeleteDialog(
                                      product.$id,
                                      COLLECTIONS.PRODUCTS,
                                      "Product",
                                    )
                                  }
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </Container>
        </section>
      </main>

      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this {deleteItem?.type.toLowerCase()}
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
}
