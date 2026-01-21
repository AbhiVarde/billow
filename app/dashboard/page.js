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
import { Alert, AlertDescription } from "@/components/ui/alert";

import { Query, ID } from "appwrite";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, AlertCircle } from "lucide-react";
import {
  INDIAN_STATES,
  PRODUCT_TYPES,
  PRODUCT_UNITS,
  PLAN_LIMITS,
} from "../contants";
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

  const [invoiceFilter, setInvoiceFilter] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");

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

  const filteredInvoices = invoices.filter((invoice) => {
    if (invoiceFilter === "all") return true;
    if (invoiceFilter === "recent") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(invoice.$createdAt) >= thirtyDaysAgo;
    }
    return true;
  });

  const filteredCustomers = customers.filter((customer) =>
    customerFilter === ""
      ? true
      : customer.name.toLowerCase().includes(customerFilter.toLowerCase()) ||
        customer.gstin?.toLowerCase().includes(customerFilter.toLowerCase()) ||
        customer.state.toLowerCase().includes(customerFilter.toLowerCase()),
  );

  const filteredProducts = products.filter((product) =>
    productFilter === ""
      ? true
      : product.name.toLowerCase().includes(productFilter.toLowerCase()) ||
        product.hsn?.toLowerCase().includes(productFilter.toLowerCase()) ||
        product.productType
          ?.toLowerCase()
          .includes(productFilter.toLowerCase()),
  );

  // Calculate plan limits and availability
  const isPro = userDoc?.isPro || false;
  const limits = isPro ? PLAN_LIMITS.PRO : PLAN_LIMITS.FREE;

  const canAddCustomer = customers.length < limits.customers;
  const canAddProduct = products.length < limits.products;
  const canCreateInvoice = invoices.length < limits.invoices;

  const handleSave = async (type) => {
    const isCustomer = type === "customer";
    const form = isCustomer ? customerForm : productForm;
    const editing = isCustomer ? editingCustomer : editingProduct;
    const collection = isCustomer
      ? COLLECTIONS.CUSTOMERS
      : COLLECTIONS.PRODUCTS;

    // Check limits only when creating new items (not editing)
    if (!editing) {
      if (isCustomer && !canAddCustomer) {
        toast.error(
          `${isPro ? "Pro" : "Free"} plan limit: ${limits.customers} customers`,
          {
            description: isPro
              ? "You've reached your plan limit"
              : "Upgrade to Pro for up to 100 customers",
          },
        );
        return;
      }
      if (!isCustomer && !canAddProduct) {
        toast.error(
          `${isPro ? "Pro" : "Free"} plan limit: ${limits.products} products`,
          {
            description: isPro
              ? "You've reached your plan limit"
              : "Upgrade to Pro for up to 200 products",
          },
        );
        return;
      }
    }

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
        setCustomerForm({
          name: "",
          gstin: "",
          state: "",
          pan: "",
          phone: "",
          address: "",
        });
      } else {
        setProductDialog(false);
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
    if (!canCreateInvoice) {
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
    const canAdd = isCustomer ? canAddCustomer : canAddProduct;

    return (
      <Dialog
        open={dialog}
        onOpenChange={(open) => {
          setDialog(open);
          if (!open) resetDialog(type);
        }}
      >
        <DialogTrigger asChild>
          <Button size="sm" disabled={!canAdd && !editing}>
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

  const LimitAlert = ({ type, current, limit }) => (
    <Alert className="mb-4">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        You've reached the {type} limit ({current}/{limit}) for the{" "}
        {isPro ? "Pro" : "Free"} plan.{" "}
        {!isPro && (
          <>
            <a href="/#pricing" className="underline font-medium">
              Upgrade to Pro
            </a>{" "}
            to add more.
          </>
        )}
      </AlertDescription>
    </Alert>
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
                  GSTIN: {userDoc?.gstin}{" "}
                  {isPro && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                      Pro Plan
                    </span>
                  )}
                </p>
              </div>
              <Button
                onClick={handleCreateInvoice}
                className="h-9 px-4"
                disabled={!canCreateInvoice}
              >
                <Plus className="w-4 h-4" />
                Create Invoice
              </Button>
            </div>

            {!canCreateInvoice && (
              <LimitAlert
                type="invoice"
                current={invoices.length}
                limit={limits.invoices}
              />
            )}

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
                    Invoices ({invoices.length}/{limits.invoices})
                  </TabsTrigger>
                  <TabsTrigger value="customers">
                    Customers ({customers.length}/{limits.customers})
                  </TabsTrigger>
                  <TabsTrigger value="products">
                    Products ({products.length}/{limits.products})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="invoices" className="mt-4">
                  <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    <Select
                      value={invoiceFilter}
                      onValueChange={setInvoiceFilter}
                    >
                      <SelectTrigger className="w-full sm:w-50">
                        <SelectValue placeholder="Filter invoices" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Invoices</SelectItem>
                        <SelectItem value="recent">Last 30 Days</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="text-sm text-muted-foreground flex items-center">
                      Showing {filteredInvoices.length} of {invoices.length}
                    </div>
                  </div>

                  {filteredInvoices.length === 0 ? (
                    <EmptyState
                      message={
                        invoiceFilter === "all"
                          ? "No invoices yet"
                          : "No invoices match the selected filter"
                      }
                    />
                  ) : (
                    <div className="bg-card rounded-lg overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Invoice No</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredInvoices.map((invoice) => (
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
                  {!canAddCustomer && !editingCustomer && (
                    <LimitAlert
                      type="customer"
                      current={customers.length}
                      limit={limits.customers}
                    />
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    <Input
                      placeholder="Search by name, GSTIN, or state..."
                      value={customerFilter}
                      onChange={(e) => setCustomerFilter(e.target.value)}
                      className="w-full sm:max-w-xs"
                    />
                    <div className="flex items-center gap-3 sm:ml-auto">
                      <div className="text-sm text-muted-foreground">
                        {filteredCustomers.length} of {customers.length}
                      </div>
                      {renderFormDialog("customer")}
                    </div>
                  </div>

                  {filteredCustomers.length === 0 ? (
                    <EmptyState
                      message={
                        customerFilter
                          ? "No customers match your search"
                          : "No customers yet. Add your first customer above."
                      }
                    />
                  ) : (
                    <div className="bg-card rounded-lg overflow-x-auto">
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
                          {filteredCustomers.map((customer) => (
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
                  {!canAddProduct && !editingProduct && (
                    <LimitAlert
                      type="product"
                      current={products.length}
                      limit={limits.products}
                    />
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    <Input
                      placeholder="Search by name, HSN, or type..."
                      value={productFilter}
                      onChange={(e) => setProductFilter(e.target.value)}
                      className="w-full sm:max-w-xs"
                    />
                    <div className="flex items-center gap-3 sm:ml-auto">
                      <div className="text-sm text-muted-foreground">
                        {filteredProducts.length} of {products.length}
                      </div>
                      {renderFormDialog("product")}
                    </div>
                  </div>

                  {filteredProducts.length === 0 ? (
                    <EmptyState
                      message={
                        productFilter
                          ? "No products match your search"
                          : "No products yet. Add your first product above."
                      }
                    />
                  ) : (
                    <div className="bg-card rounded-lg overflow-x-auto">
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
                          {filteredProducts.map((product) => (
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
