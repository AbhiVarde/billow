"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Query } from "appwrite";
import { databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { useAuth } from "@/contexts/auth-context";

import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, ArrowLeft } from "lucide-react";
import { PRODUCT_UNITS, GST_STATE_CODES, numberToWords } from "@/app/contants";
import { toast } from "sonner";

export default function InvoiceViewPage() {
  const { user, userDoc, loading: authLoading } = useAuth();

  const [invoice, setInvoice] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [pdfType, setPdfType] = useState("original");

  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      loadInvoiceData();
    } else {
      router.replace("/login");
    }
  }, [user, userDoc, authLoading, router]);

  const loadInvoiceData = async () => {
    if (!user) return;

    try {
      const invoiceDoc = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.INVOICES,
        params.id,
      );

      if (invoiceDoc.userId !== user.$id) {
        toast.error("Unauthorized access");
        router.push("/dashboard");
        return;
      }

      setInvoice(invoiceDoc);

      const customerDoc = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.CUSTOMERS,
        invoiceDoc.customerId,
      );
      setCustomer(customerDoc);

      const itemsRes = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.INVOICE_ITEMS,
        [Query.equal("invoiceId", params.id)],
      );

      const itemsWithProducts = await Promise.all(
        itemsRes.documents.map(async (item) => {
          const product = await databases.getDocument(
            DATABASE_ID,
            COLLECTIONS.PRODUCTS,
            item.productId,
          );
          return {
            ...item,
            productName: product.name,
            productHsn: product.hsn,
            unit: PRODUCT_UNITS.includes(product.unit) ? product.unit : "—",
          };
        }),
      );

      setInvoiceItems(itemsWithProducts);
    } catch (err) {
      console.error("Error loading invoice:", err);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (downloading) return;

    const isPro = !!userDoc?.isPro;

    if (!isPro && invoice.pdfDownloaded) {
      toast.error("Free users can download each invoice only once");
      return;
    }

    try {
      setDownloading(true);
      toast.info("Generating PDF...");

      const res = await fetch(
        `/api/invoice/pdf?id=${params.id}&type=${pdfType}`,
      );

      if (!res.ok) {
        throw new Error("PDF generation failed");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoice.invoiceNumber || "invoice"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);

      if (!isPro) {
        await databases.updateDocument(
          DATABASE_ID,
          COLLECTIONS.INVOICES,
          params.id,
          { pdfDownloaded: true },
        );
        setInvoice((prev) => ({ ...prev, pdfDownloaded: true }));
      }

      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user || !invoice || !customer || !userDoc) {
    return null;
  }

  const isPro = !!userDoc.isPro;

  const BUSINESS_STATE = userDoc?.state || "—";
  const customerState = customer?.state || "—";
  const isSameState = BUSINESS_STATE === customerState;

  const cgst = invoice.cgst || 0;
  const sgst = invoice.sgst || 0;
  const igst = invoice.igst || 0;
  const gstRate = invoiceItems[0]?.gstRate || 0;

  const supplierStateCode = GST_STATE_CODES[userDoc.state] || "—";
  const customerStateCode = GST_STATE_CODES[customer.state] || "—";

  // Get discount information
  const hasDiscount = invoice.discountAmount > 0;
  const discountType = invoice.discountType || "PERCENT";
  const discountValue = invoice.discountValue || 0;
  const discountAmount = invoice.discountAmount || 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={user} />
      <main className="flex-1 pt-14">
        <section className="py-4 sm:py-8">
          <Container>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 print:hidden">
              <Button
                variant="ghost"
                onClick={() => router.push("/dashboard")}
                className="gap-2 shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>

              <div className="flex flex-wrap gap-2 w-full sm:w-auto sm:flex-nowrap">
                {isPro && (
                  <Select value={pdfType} onValueChange={setPdfType}>
                    <SelectTrigger className="w-full xs:w-[140px] sm:w-44">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="original">Original</SelectItem>
                      <SelectItem value="both">Original + Duplicate</SelectItem>
                    </SelectContent>
                  </Select>
                )}

                <Button
                  onClick={handleDownloadPDF}
                  className="gap-2 flex-1 xs:flex-initial"
                  disabled={downloading || (!isPro && invoice.pdfDownloaded)}
                  size="default"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? "Generating..." : "Download PDF"}
                </Button>
              </div>
            </div>

            <div
              id="invoice"
              className="invoice-container bg-white border border-gray-300 shadow-sm rounded-lg overflow-hidden max-w-4xl mx-auto print:shadow-none print:rounded-none print:border-0"
            >
              <div className="border-b border-gray-300 px-4 sm:px-8 py-6 sm:py-8">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-medium text-black">
                      TAX INVOICE
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                      GST Invoice under GST Act
                      {pdfType === "original" ? " (ORIGINAL)" : ""}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-medium text-lg text-black">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Date:{" "}
                      {new Date(invoice.$createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 px-4 sm:px-8 py-6 sm:py-8 border-b border-gray-300">
                <div>
                  <h3 className="font-medium text-xs text-gray-500 mb-3 uppercase tracking-wide">
                    FROM (SUPPLIER)
                  </h3>
                  <p className="font-medium text-lg text-black mb-1">
                    {userDoc.businessName}
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {userDoc.address || "—"}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    State: {userDoc.state}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    Code: {supplierStateCode}
                  </p>
                  <div className="mt-4 space-y-1 text-sm">
                    <p>
                      <span className="font-medium">GSTIN:</span>{" "}
                      {userDoc.gstin}
                    </p>
                    <p>
                      <span className="font-medium">PAN:</span>{" "}
                      {userDoc.pan || "—"}
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span>{" "}
                      {userDoc.phone || "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-xs text-gray-500 mb-3 uppercase tracking-wide">
                    TO (BILL TO)
                  </h3>
                  <p className="font-medium text-lg text-black mb-1">
                    {customer.name}
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {customer.address || "—"}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    State: {customer.state}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    Code: {customerStateCode}
                  </p>
                  <div className="mt-4 space-y-1 text-sm">
                    <p>
                      <span className="font-medium">GSTIN:</span>{" "}
                      {customer.gstin || "Unregistered"}
                    </p>
                    <p>
                      <span className="font-medium">PAN:</span>{" "}
                      {customer.pan || "—"}
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span>{" "}
                      {customer.phone || "—"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-4 sm:px-8 py-6 sm:py-8 overflow-x-auto">
                <table className="w-full text-xs sm:text-sm border-collapse min-w-full">
                  <thead>
                    <tr className="border-b border-gray-300 bg-gray-100">
                      <th className="text-left py-2 px-2 font-medium">
                        Description of Goods
                      </th>
                      <th className="text-center py-2 px-2 font-medium w-24">
                        HSN/SAC
                      </th>
                      <th className="text-center py-2 px-2 font-medium w-15">
                        Qty
                      </th>
                      <th className="text-center py-2 px-2 font-medium w-15">
                        Unit
                      </th>
                      <th className="text-right py-2 px-2 font-medium w-24">
                        Rate (Rs.)
                      </th>
                      <th className="text-center py-2 px-2 font-medium w-15">
                        GST %
                      </th>
                      <th className="text-right py-2 px-2 font-medium w-30">
                        Amount (Rs.)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50"
                      >
                        <td className="py-2 px-2 text-gray-900 wrap-break-word break-all max-w-85 text-xs sm:text-sm leading-snug">
                          {item.productName}
                        </td>

                        <td className="text-center py-2 px-2 text-gray-700">
                          {item.productHsn || "—"}
                        </td>

                        <td className="text-center py-2 px-2 text-gray-700">
                          {item.quantity}
                        </td>

                        <td className="text-center py-2 px-2 text-gray-700 font-medium">
                          {item.unit}
                        </td>

                        <td className="text-right py-2 px-2 text-gray-700">
                          Rs. {Number(item.price).toFixed(2)}
                        </td>

                        <td className="text-center py-2 px-2 text-gray-700">
                          {item.gstRate}%
                        </td>

                        <td className="text-right py-2 px-2 font-medium text-black">
                          Rs. {Number(item.total).toFixed(2)}
                        </td>
                      </tr>
                    ))}

                    {hasDiscount && (
                      <tr className="border-b border-gray-300">
                        <td
                          colSpan="6"
                          className="py-2 px-2 text-right font-medium text-gray-700"
                        >
                          Discount{" "}
                          {discountType === "PERCENT"
                            ? `(${discountValue}%)`
                            : "(Flat)"}
                        </td>
                        <td className="text-right py-2 px-2 font-medium text-red-600">
                          -Rs. {discountAmount.toFixed(2)}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="mt-8 sm:mt-10 space-y-6">
                  <div className="border border-gray-300 rounded-lg overflow-hidden w-full">
                    <div className="bg-gray-100 px-4 sm:px-6 py-3 font-medium border-b border-gray-300 text-black">
                      Amount Summary
                    </div>
                    <div className="p-4 sm:p-6 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-700">Taxable Value</span>
                        <span className="font-medium">
                          Rs. {(invoice.subtotal || 0).toFixed(2)}
                        </span>
                      </div>

                      {gstRate > 0 && (
                        <>
                          {isSameState ? (
                            <>
                              <div className="flex justify-between">
                                <span className="text-gray-700">
                                  CGST ({gstRate / 2}%)
                                </span>
                                <span className="font-medium">
                                  Rs. {cgst.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">
                                  SGST / UTGST ({gstRate / 2}%)
                                </span>
                                <span className="font-medium">
                                  Rs. {sgst.toFixed(2)}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="flex justify-between">
                              <span className="text-gray-700">
                                IGST ({gstRate}%)
                              </span>
                              <span className="font-medium">
                                Rs. {igst.toFixed(2)}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between font-medium">
                            <span className="text-gray-700">Total GST</span>
                            <span>
                              Rs. {(invoice.gstAmount || 0).toFixed(2)}
                            </span>
                          </div>
                        </>
                      )}

                      <div className="border-t border-gray-300 pt-3 flex justify-between font-medium text-base text-black">
                        <span>Grand Total</span>
                        <span>Rs. {(invoice.totalAmount || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-700">
                    <p>
                      Amount in words:{" "}
                      <span className="font-medium text-black not-italic">
                        Rupees {numberToWords(invoice.totalAmount || 0)} Only
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-300 bg-gray-50 px-4 sm:px-8 py-6 text-sm text-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-black mb-2">
                      Bank Details
                    </h4>
                    <p>
                      <span className="font-medium">Bank Name:</span>{" "}
                      {userDoc.bankName || "—"}
                    </p>
                    <p>
                      <span className="font-medium">A/c No.:</span>{" "}
                      {userDoc.bankAccountNo || "—"}
                    </p>
                    <p>
                      <span className="font-medium">IFSC:</span>{" "}
                      {userDoc.bankIfsc || "—"}
                    </p>
                  </div>
                  <div className="text-left md:text-left pt-3 md:pt-0">
                    <h4 className="font-medium text-black mb-2">
                      Terms & Conditions
                    </h4>
                    <p className="mb-1">
                      i. Goods once sold will not be taken back or exchanged.
                    </p>
                    <p className="mb-1">
                      ii. Subject to {userDoc.state} jurisdiction only.
                    </p>
                    <p className="mb-2">
                      iii. E. & O.E. (Errors and Omissions Excepted).
                    </p>
                    <p className="mt-3 text-xs text-gray-500">
                      This is a computer-generated invoice and does not require
                      signature.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-300 px-4 sm:px-8 py-6 flex justify-between">
                <div className="text-left">
                  <div className="h-16"></div>
                  <p className="text-sm font-medium text-black">
                    For {userDoc.businessName}
                  </p>
                </div>

                <div className="text-right">
                  <div className="h-16"></div>
                  <p className="text-xs text-gray-500 mt-2">
                    Authorized Signatory
                  </p>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />

      <style jsx global>{`
        .invoice-container {
          background-color: #ffffff !important;
          color: #000000 !important;
        }

        .invoice-container *,
        .invoice-container *::before,
        .invoice-container *::after {
          color-scheme: light !important;
          background-color: transparent;
        }

        .invoice-container .text-black,
        .invoice-container h1,
        .invoice-container h3,
        .invoice-container h4,
        .invoice-container .font-bold,
        .invoice-container .font-semibold {
          color: #000000 !important;
        }

        .invoice-container .text-gray-900 {
          color: #111827 !important;
        }

        .invoice-container .text-gray-800 {
          color: #1f2937 !important;
        }

        .invoice-container .text-gray-700,
        .invoice-container p,
        .invoice-container span,
        .invoice-container td {
          color: #374151 !important;
        }

        .invoice-container .text-gray-600 {
          color: #4b5563 !important;
        }

        .invoice-container .text-gray-500 {
          color: #6b7280 !important;
        }

        .invoice-container .text-red-600 {
          color: #dc2626 !important;
        }

        .invoice-container {
          background-color: #ffffff !important;
        }

        .invoice-container .bg-white {
          background-color: #ffffff !important;
        }

        .invoice-container .bg-gray-50 {
          background-color: #f9fafb !important;
        }

        .invoice-container .bg-gray-100,
        .invoice-container thead tr {
          background-color: #f3f4f6 !important;
        }

        .invoice-container .border-gray-200 {
          border-color: #e5e7eb !important;
        }

        .invoice-container .border-gray-300,
        .invoice-container .border {
          border-color: #d1d5db !important;
        }

        .invoice-container table {
          color: #000000 !important;
        }

        .invoice-container th {
          background-color: #f3f4f6 !important;
          color: #000000 !important;
        }

        .invoice-container tbody tr:hover {
          background-color: #f9fafb !important;
        }

        .invoice-container,
        .invoice-container * {
          --tw-text-opacity: 1 !important;
          --tw-bg-opacity: 1 !important;
        }

        .invoice-container td.break-words,
        .invoice-container .break-words {
          word-wrap: break-word !important;
          word-break: break-word !important;
          overflow-wrap: break-word !important;
        }

        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          main {
            padding-top: 0 !important;
          }
          .invoice-container {
            visibility: visible;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
            background-color: #ffffff !important;
          }
          .invoice-container * {
            visibility: visible;
          }
          .px-4,
          .sm\\:px-8 {
            padding-left: 32px !important;
            padding-right: 32px !important;
          }
          table {
            page-break-inside: avoid;
            min-width: 100% !important;
          }
          thead {
            display: table-header-group;
          }
          tr {
            page-break-inside: avoid;
          }
        }

        @media (max-width: 360px) {
          .xs\\:inline {
            display: inline !important;
          }
          .xs\\:hidden {
            display: none !important;
          }
          .xs\\:w-auto {
            width: auto !important;
          }
          .xs\\:w-\\[140px\\] {
            width: 140px !important;
          }
          .xs\\:flex-initial {
            flex: initial !important;
          }
        }
      `}</style>
    </div>
  );
}
