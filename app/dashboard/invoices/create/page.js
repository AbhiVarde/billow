"use client";
import { useEffect, useState } from "react";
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
import { Query, ID } from "appwrite";
import { toast } from "sonner";

export default function CreateInvoicePage() {
  const [user, setUser] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [step, setStep] = useState("customer");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState("");
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerGstin, setCustomerGstin] = useState("");
  const [customerState, setCustomerState] = useState("");

  const [productName, setProductName] = useState("");
  const [productHsn, setProductHsn] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productGst, setProductGst] = useState("");

  const [quantity, setQuantity] = useState("1");

  const inputClass =
    "bg-background! placeholder:text-muted-foreground! focus-visible:ring-0 focus-visible:ring-offset-0";
  const selectTriggerClass =
    "w-full h-9 bg-background! data-[placeholder]:text-muted-foreground! focus:ring-0 focus:ring-offset-0 border-input";

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await account.get();
      setUser(userData);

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

      if (customersRes.documents.length > 0 && !isAddingCustomer) {
        setSelectedCustomerId(customersRes.documents[0].$id);
      }
      if (productsRes.documents.length > 0 && !isAddingProduct) {
        setSelectedProductId(productsRes.documents[0].$id);
      }
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCustomer = async () => {
    const name = customerName.trim();
    const state = customerState.trim();
    if (!name || !state) {
      toast.error("Please fill required fields");
      return;
    }

    setSaving(true);
    try {
      const newCustomer = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.CUSTOMERS,
        ID.unique(),
        {
          userId: user.$id,
          name,
          gstin: customerGstin.trim(),
          state,
        },
      );

      toast.success("Customer added");
      setCustomerName("");
      setCustomerGstin("");
      setCustomerState("");
      setIsAddingCustomer(false);
      await loadData();
      setSelectedCustomerId(newCustomer.$id);
      setStep("product");
    } catch (err) {
      toast.error("Failed to save customer", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProduct = async () => {
    const name = productName.trim();
    const priceStr = productPrice.trim();
    const gstStr = productGst.trim();

    if (!name || !priceStr || !gstStr) {
      toast.error("Please fill all required fields");
      return;
    }

    const price = parseFloat(priceStr);
    const gst = parseFloat(gstStr);

    if (isNaN(price) || isNaN(gst)) {
      toast.error("Price and GST must be valid numbers");
      return;
    }

    setSaving(true);
    try {
      const newProduct = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.PRODUCTS,
        ID.unique(),
        {
          userId: user.$id,
          name,
          hsn: productHsn.trim(),
          price,
          gstRate: gst,
        },
      );

      toast.success("Product added");
      setIsAddingProduct(false);
      await loadData();
      setSelectedProductId(newProduct.$id);
      setStep("quantity");
    } catch (err) {
      toast.error("Failed to save product", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const selectedCustomer = customers.find((c) => c.$id === selectedCustomerId);
  const selectedProduct = products.find((p) => p.$id === selectedProductId);

  const priceNum = selectedProduct
    ? Number(selectedProduct.price) || 0
    : Number(parseFloat(productPrice)) || 0;

  const gstPercent = selectedProduct
    ? Number(selectedProduct.gstRate) || 0
    : Number(parseFloat(productGst)) || 0;

  const qty = Number(quantity) || 1;

  const subtotal = priceNum * qty;
  const gstAmount = subtotal * (gstPercent / 100);
  const total = subtotal + gstAmount;

  const handleBack = () => {
    if (step === "preview") {
      setStep("quantity");
    } else if (step === "quantity") {
      setStep("product");
    } else if (step === "product") {
      if (isAddingProduct) {
        setIsAddingProduct(false);
      } else {
        setStep("customer");
      }
    } else if (step === "customer") {
      if (isAddingCustomer) {
        setIsAddingCustomer(false);
      }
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
            <h1 className="text-2xl font-medium mb-1">Create GST Invoice</h1>
            <p className="text-sm text-muted-foreground mb-8">
              {step === "customer" && "Step 1: Select or add customer"}
              {step === "product" && "Step 2: Select or add product/service"}
              {step === "quantity" && "Step 3: Quantity & Amount"}
              {step === "preview" && "Step 4: Review GST Invoice"}
            </p>

            <div className="max-w-2xl mx-auto">
              {step === "customer" && (
                <div className="bg-card rounded-lg p-6 space-y-5">
                  <h2 className="text-[16px] font-medium">Customer</h2>

                  {customers.length > 0 && !isAddingCustomer ? (
                    <>
                      <div className="space-y-1.5">
                        <Label>Select Customer</Label>
                        <Select
                          value={selectedCustomerId}
                          onValueChange={setSelectedCustomerId}
                        >
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder="Choose a customer" />
                          </SelectTrigger>
                          <SelectContent>
                            {customers.map((cust) => (
                              <SelectItem key={cust.$id} value={cust.$id}>
                                {cust.name}{" "}
                                {cust.gstin ? `(${cust.gstin})` : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setIsAddingCustomer(true);
                          setSelectedCustomerId("");
                          setCustomerName("");
                          setCustomerGstin("");
                          setCustomerState("");
                        }}
                      >
                        + Add New Customer
                      </Button>

                      <Button
                        className="w-full h-9"
                        disabled={saving || !selectedCustomerId}
                        onClick={() => setStep("product")}
                      >
                        Continue
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <Label>Customer Name *</Label>
                          <Input
                            className={inputClass}
                            placeholder="Enter customer name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>GSTIN (optional)</Label>
                          <Input
                            className={inputClass}
                            placeholder="Enter GSTIN"
                            value={customerGstin}
                            onChange={(e) =>
                              setCustomerGstin(e.target.value.toUpperCase())
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>State *</Label>
                          <Input
                            className={inputClass}
                            placeholder="Enter state"
                            value={customerState}
                            onChange={(e) => setCustomerState(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6">
                        {customers.length > 0 && (
                          <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => setIsAddingCustomer(false)}
                          >
                            Back to list
                          </Button>
                        )}
                        <Button
                          className="flex-1 h-9"
                          disabled={
                            saving ||
                            !customerName.trim() ||
                            !customerState.trim()
                          }
                          onClick={handleSaveCustomer}
                        >
                          {saving ? "Saving..." : "Save & Continue"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {step === "product" && (
                <div className="bg-card rounded-lg p-6 space-y-5">
                  <h2 className="text-[16px] font-medium">Product / Service</h2>

                  {products.length > 0 && !isAddingProduct ? (
                    <>
                      <div className="space-y-1.5">
                        <Label>Select Product</Label>
                        <Select
                          value={selectedProductId}
                          onValueChange={setSelectedProductId}
                        >
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder="Choose a product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((prod) => (
                              <SelectItem key={prod.$id} value={prod.$id}>
                                {prod.name} - ₹{prod.price} ({prod.gstRate}%
                                GST)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setIsAddingProduct(true);
                          setSelectedProductId("");
                          setProductName("");
                          setProductHsn("");
                          setProductPrice("");
                          setProductGst("");
                        }}
                      >
                        + Add New Product
                      </Button>

                      <div className="flex gap-3 mt-6">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={handleBack}
                        >
                          Back
                        </Button>
                        <Button
                          className="flex-1 h-9"
                          disabled={saving || !selectedProductId}
                          onClick={() => setStep("quantity")}
                        >
                          Continue
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <Label>Product/Service Name *</Label>
                          <Input
                            className={inputClass}
                            placeholder="e.g. Website Development"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>HSN / SAC Code (optional)</Label>
                          <Input
                            className={inputClass}
                            placeholder="e.g. 998314"
                            value={productHsn}
                            onChange={(e) => setProductHsn(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Price (₹) *</Label>
                          <Input
                            className={inputClass}
                            type="number"
                            placeholder="Unit price"
                            value={productPrice}
                            onChange={(e) => setProductPrice(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>GST % *</Label>
                          <Input
                            className={inputClass}
                            type="number"
                            placeholder="e.g. 18"
                            value={productGst}
                            onChange={(e) => setProductGst(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6">
                        {products.length > 0 && (
                          <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => setIsAddingProduct(false)}
                          >
                            Back to list
                          </Button>
                        )}
                        <Button
                          className="flex-1 h-9"
                          disabled={
                            saving ||
                            !productName.trim() ||
                            !productPrice.trim() ||
                            !productGst.trim()
                          }
                          onClick={handleSaveProduct}
                        >
                          {saving ? "Saving..." : "Save & Continue"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {step === "quantity" && (
                <div className="bg-card rounded-lg p-6 space-y-6">
                  <h2 className="text-lg font-medium">Quantity & Amount</h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1.5">
                      <Label>Quantity</Label>
                      <Input
                        className={inputClass}
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value || "1")}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Unit Price</Label>
                      <div className="text-lg font-medium">
                        ₹{priceNum.toFixed(2)}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label>GST Rate</Label>
                      <div className="text-lg font-medium">{gstPercent}%</div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-5 bg-muted/30">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal (₹)</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>CGST ({gstPercent / 2}%) (₹)</span>
                        <span>₹{(gstAmount / 2).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>SGST ({gstPercent / 2}%) (₹)</span>
                        <span>₹{(gstAmount / 2).toFixed(2)}</span>
                      </div>
                      <div className="border-t pt-3 flex justify-between font-medium text-lg">
                        <span>Total Amount (₹)</span>
                        <span>₹{total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={handleBack}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => setStep("preview")}
                    >
                      Preview GST Invoice
                    </Button>
                  </div>
                </div>
              )}

              {step === "preview" && (
                <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden max-w-4xl mx-auto">
                  <div className="bg-blue-900 text-white p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h1 className="text-2xl font-bold">TAX INVOICE</h1>
                        <p className="text-sm opacity-90 mt-1">
                          GST Invoice under GST Act
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">Invoice No: [AUTO]</p>
                        <p className="text-sm">
                          Date: {new Date().toLocaleDateString("en-IN")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 p-6 border-b">
                    <div>
                      <h3 className="font-bold text-lg mb-2">
                        Supplier Details
                      </h3>
                      <p className="font-medium">Your Business Name</p>
                      <p className="text-sm">Your Address Line 1</p>
                      <p className="text-sm">Your Address Line 2, City</p>
                      <p className="text-sm">State: Gujarat, PIN: 395xxx</p>
                      <p className="text-sm mt-2">
                        GSTIN:{" "}
                        <span className="font-medium">24XXXXXXXXXXXX</span>
                      </p>
                    </div>

                    <div>
                      <h3 className="font-bold text-lg mb-2">
                        Bill To / Ship To
                      </h3>
                      <p className="font-medium">
                        {selectedCustomer?.name || customerName}
                      </p>
                      <p className="text-sm">
                        GSTIN:{" "}
                        {selectedCustomer?.gstin ||
                          customerGstin ||
                          "Unregistered"}
                      </p>
                      <p className="text-sm">
                        State: {selectedCustomer?.state || customerState}
                      </p>
                    </div>
                  </div>

                  <div className="p-6">
                    <table className="w-full text-sm border-collapse">
                      <thead className="bg-gray-100">
                        <tr className="border-b">
                          <th className="p-3 text-left">
                            Description of Goods
                          </th>
                          <th className="p-3 text-center">HSN/SAC</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-right">Rate (₹)</th>
                          <th className="p-3 text-right">Amount (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="p-3">
                            {selectedProduct?.name || productName}
                          </td>
                          <td className="p-3 text-center">
                            {productHsn || selectedProduct?.hsn || "-"}
                          </td>
                          <td className="p-3 text-center">{quantity}</td>
                          <td className="p-3 text-right">
                            ₹{priceNum.toFixed(2)}
                          </td>
                          <td className="p-3 text-right font-medium">
                            ₹{subtotal.toFixed(2)}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="mt-6 border rounded-lg overflow-hidden">
                      <div className="bg-gray-50 p-4 font-semibold">
                        Tax Summary
                      </div>
                      <div className="p-4">
                        <div className="flex justify-between py-1">
                          <span>Taxable Value</span>
                          <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>CGST ({gstPercent / 2}%)</span>
                          <span>₹{(gstAmount / 2).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>SGST ({gstPercent / 2}%)</span>
                          <span>₹{(gstAmount / 2).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-2 font-bold border-t mt-2">
                          <span>Total Amount</span>
                          <span>₹{total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-sm italic">
                      Amount Chargeable (in words): <br />
                      <strong>
                        One Lakh Seventy Four Thousand Nine Hundred Eighty Two
                        Only
                      </strong>
                    </div>
                  </div>

                  <div className="p-6 border-t text-center text-sm text-gray-600">
                    <p>Thank you for your business!</p>
                    <p className="mt-1">
                      This is a computer generated invoice and does not require
                      signature
                    </p>
                  </div>

                  <div className="flex gap-4 p-6 border-t bg-gray-50">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={handleBack}
                    >
                      Back
                    </Button>
                    <Button className="flex-1">Generate & Download PDF</Button>
                  </div>
                </div>
              )}
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </div>
  );
}
