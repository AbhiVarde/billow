"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { Query, ID } from "appwrite";
import { toast } from "sonner";
import {
  INDIAN_STATES,
  PRODUCT_TYPES,
  PRODUCT_UNITS,
  PLAN_LIMITS,
  GST_RATES,
} from "../contants";
import { useAuth } from "@/contexts/auth-context";

import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pencil,
  Trash2,
  Plus,
  AlertCircle,
  TrendingUp,
  FileText,
  Users,
  IndianRupee,
  CalendarIcon,
  Download,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";

const ENTITY_TYPES = {
  CUSTOMER: "customer",
  PRODUCT: "product",
  INVOICE: "invoice",
};

const INITIAL_FORMS = {
  customer: { name: "", gstin: "", state: "", pan: "", phone: "", address: "" },
  product: {
    name: "",
    hsn: "",
    price: "",
    gstRate: "",
    unit: "",
    productType: "",
  },
};

const getEntityConfig = (type) => {
  switch (type) {
    case ENTITY_TYPES.CUSTOMER:
      return {
        collection: COLLECTIONS.CUSTOMERS,
        limit: "customers",
        displayName: "Customer",
        fields: ["name", "state"],
      };
    case ENTITY_TYPES.PRODUCT:
      return {
        collection: COLLECTIONS.PRODUCTS,
        limit: "products",
        displayName: "Product",
        fields: ["name", "price", "gstRate", "unit", "productType"],
      };
    default:
      return null;
  }
};

const validateForm = (type, form) => {
  if (type === ENTITY_TYPES.CUSTOMER) {
    const requiredFields = [
      "name",
      "gstin",
      "state",
      "pan",
      "phone",
      "address",
    ];
    return requiredFields.every((field) => form[field]?.trim());
  }

  if (type === ENTITY_TYPES.PRODUCT) {
    const requiredFields = [
      "name",
      "hsn",
      "price",
      "gstRate",
      "unit",
      "productType",
    ];
    return requiredFields.every((field) => {
      const value = form[field];
      return typeof value === "string" ? value.trim() : value;
    });
  }

  return false;
};

const prepareFormData = (type, form) => {
  switch (type) {
    case ENTITY_TYPES.CUSTOMER:
      return {
        name: form.name.trim(),
        gstin: form.gstin.trim(),
        state: form.state,
        pan: form.pan.trim().toUpperCase(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      };
    case ENTITY_TYPES.PRODUCT:
      return {
        name: form.name.trim(),
        hsn: form.hsn.trim(),
        price: parseFloat(form.price),
        gstRate: parseFloat(form.gstRate),
        unit: form.unit,
        productType: form.productType,
      };
    default:
      return {};
  }
};

const StatsCard = ({ title, value, subtitle, icon: Icon }) => (
  <div className="bg-card rounded-lg p-4">
    <div className="flex items-center justify-between mb-2">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <Icon className="w-4 h-4 text-muted-foreground" />
    </div>
    <div className="space-y-1">
      <p className="text-xl font-semibold tracking-tight">{value}</p>
      {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="bg-card rounded-lg p-12 text-center">
    <p className="text-muted-foreground">{message}</p>
  </div>
);

const LimitAlert = ({ type, current, limit, isPro }) => (
  <Alert className="mb-4">
    <AlertCircle className="h-4 w-4 shrink-0" />

    <AlertDescription className="flex flex-wrap items-center gap-1 text-sm">
      <span>
        You’ve reached your <span className="font-medium">{type}</span> limit (
        <span className="font-medium">{current}</span>/
        <span className="font-medium">{limit}</span>) on the{" "}
        <span className="font-medium">{isPro ? "Pro" : "Free"} plan</span>.
      </span>

      {!isPro && (
        <>
          <span>Upgrade to</span>
          <a
            href="/#pricing"
            className="font-medium underline underline-offset-2"
          >
            Pro
          </a>
          <span>to add more.</span>
        </>
      )}
    </AlertDescription>
  </Alert>
);

const CustomerFields = ({ form, setForm }) => (
  <>
    <div className="space-y-1.5">
      <Label>Customer Name</Label>
      <Input
        value={form.name || ""}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        placeholder="Enter customer name"
      />
    </div>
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
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
        onChange={(e) => setForm({ ...form, address: e.target.value })}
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
);

const ProductFields = ({ form, setForm }) => (
  <>
    <div className="space-y-1.5">
      <Label>Product/Service Name</Label>
      <Input
        value={form.name || ""}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        placeholder="e.g. Local Supplier"
      />
    </div>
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
          onValueChange={(val) => setForm({ ...form, productType: val })}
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
        onChange={(e) => setForm({ ...form, price: e.target.value })}
        placeholder="Unit price"
      />
    </div>
    <div className="space-y-1.5">
      <Label>GST %</Label>
      <Select
        value={form.gstRate?.toString() || ""}
        onValueChange={(val) => setForm({ ...form, gstRate: val })}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select GST rate" />
        </SelectTrigger>
        <SelectContent>
          {GST_RATES.map((rate) => (
            <SelectItem key={rate} value={rate.toString()}>
              {rate}%
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </>
);

export default function DashboardPage() {
  const { user, userDoc, loading: authLoading } = useAuth();
  const router = useRouter();

  // State
  const [data, setData] = useState({
    customers: [],
    products: [],
    invoices: [],
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    invoice: "",
    customer: "",
    product: "",
    date: null,
  });
  const [dialogs, setDialogs] = useState({
    customer: false,
    product: false,
    delete: false,
  });
  const [forms, setForms] = useState({
    customer: INITIAL_FORMS.customer,
    product: INITIAL_FORMS.product,
  });
  const [editing, setEditing] = useState({ customer: null, product: null });
  const [deleteItem, setDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const isPro = userDoc?.isPro || false;
  const limits = isPro ? PLAN_LIMITS.PRO : PLAN_LIMITS.FREE;

  // Load Data
  useEffect(() => {
    if (authLoading || !user) return;
    if (!userDoc?.isBusinessSetupComplete) {
      router.replace("/setup");
      return;
    }
    loadAllData();
  }, [user, userDoc, authLoading]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [customersRes, productsRes, invoicesRes] = await Promise.all([
        databases.listDocuments(DATABASE_ID, COLLECTIONS.CUSTOMERS, [
          Query.equal("userId", user.$id),
          Query.orderDesc("$createdAt"),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.PRODUCTS, [
          Query.equal("userId", user.$id),
          Query.orderDesc("$createdAt"),
        ]),
        databases.listDocuments(DATABASE_ID, COLLECTIONS.INVOICES, [
          Query.equal("userId", user.$id),
          Query.orderDesc("$createdAt"),
        ]),
      ]);

      const customerMap = Object.fromEntries(
        customersRes.documents.map((c) => [c.$id, c.name]),
      );
      const invoicesWithCustomers = invoicesRes.documents.map((inv) => ({
        ...inv,
        customerName: customerMap[inv.customerId] || "Unknown Customer",
      }));

      setData({
        customers: customersRes.documents,
        products: productsRes.documents,
        invoices: invoicesWithCustomers,
      });
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // Handlers
  const handleSave = async (type) => {
    const config = getEntityConfig(type);
    const form = forms[type];
    const editingItem = editing[type];

    if (!editingItem && data[config.limit].length >= limits[config.limit]) {
      toast.error(
        `${isPro ? "Pro" : "Free"} plan limit: ${limits[config.limit]} ${config.limit}`,
        {
          description: isPro
            ? "You've reached your plan limit"
            : `Upgrade to Pro for more ${config.limit}`,
        },
      );
      return;
    }

    if (!validateForm(type, form)) {
      toast.error(`${config.fields.join(", ")} are required`);
      return;
    }

    const formData = prepareFormData(type, form);
    if (
      type === ENTITY_TYPES.PRODUCT &&
      (isNaN(formData.price) || isNaN(formData.gstRate))
    ) {
      toast.error("Price and GST must be valid numbers");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await databases.updateDocument(
          DATABASE_ID,
          config.collection,
          editingItem.$id,
          formData,
        );
        toast.success(`${config.displayName} updated`);
      } else {
        await databases.createDocument(
          DATABASE_ID,
          config.collection,
          ID.unique(),
          { ...formData, userId: user.$id },
        );
        toast.success(`${config.displayName} added`);
      }

      setDialogs({ ...dialogs, [type]: false });
      setEditing({ ...editing, [type]: null });
      setForms({ ...forms, [type]: INITIAL_FORMS[type] });
      loadAllData();
    } catch (err) {
      toast.error(`Failed to save ${config.displayName.toLowerCase()}`, {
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
      setDialogs({ ...dialogs, delete: false });
      setDeleteItem(null);
      loadAllData();
    } catch (err) {
      toast.error("Failed to delete", { description: err.message });
    }
  };

  const openDialog = (type, item = null) => {
    if (item) {
      setEditing({ ...editing, [type]: item });
      setForms({
        ...forms,
        [type]:
          type === ENTITY_TYPES.CUSTOMER
            ? {
                name: item.name || "",
                gstin: item.gstin || "",
                pan: item.pan || "",
                phone: item.phone || "",
                address: item.address || "",
                state: item.state || "",
              }
            : {
                name: item.name || "",
                hsn: item.hsn || "",
                price: item.price?.toString() || "",
                gstRate: item.gstRate?.toString() || "",
                unit: item.unit || "",
                productType: item.productType || "",
              },
      });
    }
    setDialogs({ ...dialogs, [type]: true });
  };

  const closeDialog = (type) => {
    setDialogs({ ...dialogs, [type]: false });
    setEditing({ ...editing, [type]: null });
    setForms({ ...forms, [type]: INITIAL_FORMS[type] });
  };

  // Render Dialog
  const renderDialog = (type) => {
    const config = getEntityConfig(type);
    const canAdd = data[config.limit].length < limits[config.limit];

    return (
      <Dialog
        open={dialogs[type]}
        onOpenChange={(open) => (open ? openDialog(type) : closeDialog(type))}
      >
        <DialogTrigger asChild>
          <Button size="sm" disabled={!canAdd && !editing[type]}>
            <Plus className="w-4 h-4" />
            Add {config.displayName}
          </Button>
        </DialogTrigger>
        <DialogContent key={editing[type]?.$id || "new"}>
          <DialogHeader>
            <DialogTitle>
              {editing[type] ? "Edit" : "Add"} {config.displayName}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {type === ENTITY_TYPES.CUSTOMER ? (
              <CustomerFields
                form={forms[type]}
                setForm={(f) => setForms({ ...forms, [type]: f })}
              />
            ) : (
              <ProductFields
                form={forms[type]}
                setForm={(f) => setForms({ ...forms, [type]: f })}
              />
            )}
            <Button
              onClick={() => handleSave(type)}
              disabled={saving}
              className="w-full"
            >
              {saving ? "Saving..." : editing[type] ? "Update" : "Save"}{" "}
              {config.displayName}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // Calculate Stats
  const calculateStats = () => {
    const now = new Date();
    const thisMonthInvoices = data.invoices.filter((inv) => {
      const invDate = new Date(inv.$createdAt);
      return (
        invDate.getMonth() === now.getMonth() &&
        invDate.getFullYear() === now.getFullYear()
      );
    });

    return {
      sales: thisMonthInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
      gst: thisMonthInvoices.reduce((sum, inv) => sum + inv.gstAmount, 0),
      count: thisMonthInvoices.length,
      customers: new Set(thisMonthInvoices.map((inv) => inv.customerId)).size,
      avg:
        thisMonthInvoices.length > 0
          ? thisMonthInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0) /
            thisMonthInvoices.length
          : 0,
    };
  };

  // Export to CSV
  const exportToCSV = (type) => {
    let csvContent = "";
    let filename = "";

    if (type === "invoices") {
      csvContent = "Invoice Number,Customer,Date,Subtotal,GST,Total\n";
      filtered.invoices.forEach((inv) => {
        csvContent += `${inv.invoiceNumber},${inv.customerName},${new Date(inv.$createdAt).toLocaleDateString("en-IN")},${inv.subtotal || 0},${inv.gstAmount || 0},${inv.totalAmount}\n`;
      });
      filename = "invoices.csv";
    } else if (type === "customers") {
      csvContent = "Name,GSTIN,PAN,Phone,State,Address\n";
      filtered.customers.forEach((c) => {
        csvContent += `${c.name},"${c.gstin || ""}","${c.pan || ""}","${c.phone || ""}",${c.state},"${c.address || ""}"\n`;
      });
      filename = "customers.csv";
    } else if (type === "products") {
      csvContent = "Name,HSN/SAC,Unit,Type,Price,GST %\n";
      filtered.products.forEach((p) => {
        csvContent += `${p.name},"${p.hsn || ""}",${p.unit || ""},${p.productType || ""},${p.price},${p.gstRate}\n`;
      });
      filename = "products.csv";
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    toast.success(
      `${type.charAt(0).toUpperCase() + type.slice(1)} exported successfully`,
    );
  };

  const getFilteredData = () => {
    const invoices = data.invoices.filter((inv) => {
      if (filters.invoice) {
        const searchLower = filters.invoice.toLowerCase();
        const matchesSearch =
          inv.invoiceNumber?.toLowerCase().includes(searchLower) ||
          inv.customerName?.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      if (filters.date) {
        const invDate = new Date(inv.$createdAt);
        const filterDate = new Date(filters.date);
        invDate.setHours(0, 0, 0, 0);
        filterDate.setHours(0, 0, 0, 0);
        if (invDate.getTime() !== filterDate.getTime()) return false;
      }

      return true;
    });

    const customers = data.customers.filter(
      (c) =>
        !filters.customer ||
        [c.name, c.gstin, c.state].some((f) =>
          f?.toLowerCase().includes(filters.customer.toLowerCase()),
        ),
    );

    const products = data.products.filter(
      (p) =>
        !filters.product ||
        [p.name, p.hsn, p.productType].some((f) =>
          f?.toLowerCase().includes(filters.product.toLowerCase()),
        ),
    );

    return { invoices, customers, products };
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) return null;

  const stats = calculateStats();
  const filtered = getFilteredData();
  const hasData =
    data.customers.length > 0 ||
    data.products.length > 0 ||
    data.invoices.length > 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-14">
        <section className="py-8">
          <Container>
            {/* Header */}
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-[24px] font-medium tracking-tight">
                  Welcome, {userDoc?.businessName || user?.name}
                </h2>

                <div className="flex flex-wrap items-center gap-2 text-[12px] sm:text-[13px] text-muted-foreground">
                  {userDoc?.gstin && <span>GSTIN: {userDoc.gstin}</span>}

                  {isPro && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                      Pro Plan
                    </span>
                  )}
                </div>
              </div>

              <Button
                onClick={() => {
                  if (data.invoices.length >= limits.invoices) {
                    toast.error(
                      `${isPro ? "Pro" : "Free"} plan limit: ${limits.invoices} invoices per month`,
                    );
                    return;
                  }
                  if (
                    data.customers.length === 0 ||
                    data.products.length === 0
                  ) {
                    toast.error("Please add customers and products first");
                    return;
                  }
                  router.push("/dashboard/invoices/create");
                }}
                className="h-9 w-full sm:w-auto px-4"
              >
                <Plus className="w-4 h-4" />
                Create Invoice
              </Button>
            </div>

            {data.invoices.length >= limits.invoices && (
              <LimitAlert
                type="invoice"
                current={data.invoices.length}
                limit={limits.invoices}
                isPro={isPro}
              />
            )}

            {/* Stats */}
            {hasData && (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
                <StatsCard
                  title="This Month Sales"
                  value={`₹${stats.sales.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                  subtitle={`${stats.count} invoices`}
                  icon={IndianRupee}
                />
                <StatsCard
                  title="Total GST Collected"
                  value={`₹${stats.gst.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                  subtitle="This month"
                  icon={FileText}
                />
                <StatsCard
                  title="Active Customers"
                  value={stats.customers}
                  subtitle="This month"
                  icon={Users}
                />
                <StatsCard
                  title="Avg Invoice Value"
                  value={`₹${stats.avg.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                  subtitle="This month"
                  icon={TrendingUp}
                />
              </div>
            )}

            {/* Content */}
            {!hasData ? (
              <div className="bg-card rounded-lg p-12 text-center">
                <p className="text-muted-foreground mb-6">
                  Get started by adding customers and products
                </p>
                <div className="flex gap-3 justify-center">
                  {renderDialog(ENTITY_TYPES.CUSTOMER)}
                  {renderDialog(ENTITY_TYPES.PRODUCT)}
                </div>
              </div>
            ) : (
              <Tabs defaultValue="invoices" className="w-full">
                <TabsList>
                  <TabsTrigger value="invoices">
                    Invoices ({data.invoices.length}/{limits.invoices})
                  </TabsTrigger>
                  <TabsTrigger value="customers">
                    Customers ({data.customers.length}/{limits.customers})
                  </TabsTrigger>
                  <TabsTrigger value="products">
                    Products ({data.products.length}/{limits.products})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="invoices" className="mt-4">
                  <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    {isPro && (
                      <Input
                        placeholder="Search by invoice number or customer..."
                        value={filters.invoice}
                        onChange={(e) =>
                          setFilters({ ...filters, invoice: e.target.value })
                        }
                        className="w-full sm:max-w-xs"
                      />
                    )}
                    {isPro && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full sm:w-60 justify-start text-left font-normal"
                          >
                            <CalendarIcon className="h-4 w-4" />
                            {filters.date ? (
                              format(filters.date, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={filters.date}
                            onSelect={(date) =>
                              setFilters({ ...filters, date })
                            }
                            initialFocus
                          />
                          {filters.date && (
                            <div className="p-3 border-t">
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() =>
                                  setFilters({ ...filters, date: null })
                                }
                              >
                                Clear date
                              </Button>
                            </div>
                          )}
                        </PopoverContent>
                      </Popover>
                    )}
                    <div className="flex items-center gap-3 sm:ml-auto">
                      <div className="text-sm text-muted-foreground">
                        Showing {filtered.invoices.length} of{" "}
                        {data.invoices.length}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportToCSV("invoices")}
                        disabled={!isPro || filtered.invoices.length === 0}
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </Button>
                    </div>
                  </div>
                  {filtered.invoices.length === 0 ? (
                    <EmptyState message="No invoices yet" />
                  ) : (
                    <div className="bg-card rounded-lg overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Invoice No</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">
                              Subtotal
                            </TableHead>
                            <TableHead className="text-right">GST</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filtered.invoices.map((inv) => (
                            <TableRow key={inv.$id}>
                              <TableCell className="font-medium">
                                {inv.invoiceNumber}
                              </TableCell>
                              <TableCell>{inv.customerName}</TableCell>
                              <TableCell>
                                {new Date(inv.$createdAt).toLocaleDateString(
                                  "en-IN",
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                ₹{(inv.subtotal || 0).toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right">
                                ₹{(inv.gstAmount || 0).toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                ₹{inv.totalAmount.toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    router.push(
                                      `/dashboard/invoices/${inv.$id}`,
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

                {/* Customers Tab */}
                <TabsContent value="customers" className="mt-4">
                  {data.customers.length >= limits.customers && (
                    <LimitAlert
                      type="customer"
                      current={data.customers.length}
                      limit={limits.customers}
                      isPro={isPro}
                    />
                  )}
                  <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    {isPro && (
                      <Input
                        placeholder="Search by name, GSTIN, or state..."
                        value={filters.customer}
                        onChange={(e) =>
                          setFilters({ ...filters, customer: e.target.value })
                        }
                        className="w-full sm:max-w-xs"
                      />
                    )}
                    <div className="flex items-center gap-3 sm:ml-auto">
                      <div className="text-sm text-muted-foreground">
                        {filtered.customers.length} of {data.customers.length}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportToCSV("customers")}
                        disabled={!isPro || filtered.customers.length === 0}
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </Button>
                      {renderDialog(ENTITY_TYPES.CUSTOMER)}
                    </div>
                  </div>
                  {filtered.customers.length === 0 ? (
                    <EmptyState message="No customers yet" />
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
                          {filtered.customers.map((c) => (
                            <TableRow key={c.$id}>
                              <TableCell className="font-medium">
                                {c.name}
                              </TableCell>
                              <TableCell>{c.gstin || "-"}</TableCell>
                              <TableCell>{c.pan || "-"}</TableCell>
                              <TableCell>{c.phone || "-"}</TableCell>
                              <TableCell>{c.state}</TableCell>
                              <TableCell className="max-w-45 truncate">
                                {c.address || "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    openDialog(ENTITY_TYPES.CUSTOMER, c)
                                  }
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setDeleteItem({
                                      id: c.$id,
                                      collection: COLLECTIONS.CUSTOMERS,
                                      type: "Customer",
                                    });
                                    setDialogs({ ...dialogs, delete: true });
                                  }}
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

                {/* Products Tab */}
                <TabsContent value="products" className="mt-4">
                  {data.products.length >= limits.products && (
                    <LimitAlert
                      type="product"
                      current={data.products.length}
                      limit={limits.products}
                      isPro={isPro}
                    />
                  )}
                  <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    {isPro && (
                      <Input
                        placeholder="Search by name, HSN, or type..."
                        value={filters.product}
                        onChange={(e) =>
                          setFilters({ ...filters, product: e.target.value })
                        }
                        className="w-full sm:max-w-xs"
                      />
                    )}
                    <div className="flex items-center gap-3 sm:ml-auto">
                      <div className="text-sm text-muted-foreground">
                        {filtered.products.length} of {data.products.length}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportToCSV("products")}
                        disabled={!isPro || filtered.products.length === 0}
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </Button>
                      {renderDialog(ENTITY_TYPES.PRODUCT)}
                    </div>
                  </div>
                  {filtered.products.length === 0 ? (
                    <EmptyState message="No products yet" />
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
                          {filtered.products.map((p) => (
                            <TableRow key={p.$id}>
                              <TableCell className="font-medium">
                                {p.name}
                              </TableCell>
                              <TableCell>{p.hsn || "-"}</TableCell>
                              <TableCell>{p.unit || "-"}</TableCell>
                              <TableCell>{p.productType || "-"}</TableCell>
                              <TableCell className="text-right">
                                ₹{p.price.toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right">
                                {p.gstRate}%
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    openDialog(ENTITY_TYPES.PRODUCT, p)
                                  }
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setDeleteItem({
                                      id: p.$id,
                                      collection: COLLECTIONS.PRODUCTS,
                                      type: "Product",
                                    });
                                    setDialogs({ ...dialogs, delete: true });
                                  }}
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={dialogs.delete}
        onOpenChange={(open) => setDialogs({ ...dialogs, delete: open })}
      >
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
