"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { account, databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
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
import { Query } from "appwrite";
import { toast } from "sonner";
import { Download, ArrowLeft, Printer, Share2 } from "lucide-react";
import { PRODUCT_UNITS, GST_STATE_CODES } from "@/app/contants";

export default function InvoiceViewPage() {
  const [user, setUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [pdfType, setPdfType] = useState("original");

  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    loadInvoiceData();
  }, []);

  const loadInvoiceData = async () => {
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

      const invoiceDoc = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.INVOICES,
        params.id,
      );

      if (invoiceDoc.userId !== userData.$id) {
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
      toast.error("Failed to load invoice");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (downloading) return;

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
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    try {
      const shareData = {
        title: `Invoice ${invoice.invoiceNumber}`,
        text: `Invoice for ${customer.name} - ₹${invoice.totalAmount.toFixed(2)}`,
        url: window.location.href,
      };

      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast.success("Shared successfully!");
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share error:", error);
        toast.error("Failed to share");
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[14px] text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!invoice || !customer || !userDoc) {
    return null;
  }

  const cgst = invoice.gstAmount / 2;
  const sgst = invoice.gstAmount / 2;
  const gstRate = invoiceItems[0]?.gstRate || 0;

  const supplierStateCode = GST_STATE_CODES[userDoc.state] || "—";
  const customerStateCode = GST_STATE_CODES[customer.state] || "—";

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
                <Select value={pdfType} onValueChange={setPdfType}>
                  <SelectTrigger className="w-full xs:w-[140px] sm:w-40">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="original">Original</SelectItem>
                    <SelectItem value="both">Original + Duplicate</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2 w-full xs:w-auto">
                  <Button
                    variant="outline"
                    onClick={handleShare}
                    className="gap-2 flex-1 xs:flex-initial"
                    size="default"
                  >
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Share</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handlePrint}
                    className="gap-2 flex-1 xs:flex-initial"
                    size="default"
                  >
                    <Printer className="w-4 h-4" />
                    <span className="hidden sm:inline">Print</span>
                  </Button>
                  <Button
                    onClick={handleDownloadPDF}
                    className="gap-2 flex-1 xs:flex-initial"
                    disabled={downloading}
                    size="default"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">
                      {downloading ? "Generating..." : "Download"}
                    </span>
                    <span className="sm:hidden">PDF</span>
                  </Button>
                </div>
              </div>
            </div>

            <div
              id="invoice"
              className="invoice-container bg-white border border-gray-300 shadow-sm rounded-lg overflow-hidden max-w-4xl mx-auto print:shadow-none print:rounded-none print:border-0"
            >
              <div className="border-b border-gray-300 px-4 sm:px-8 py-6 sm:py-8">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-black">
                      TAX INVOICE
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                      GST Invoice under GST Act
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-semibold text-lg text-black">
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
                  <h3 className="font-bold text-xs text-gray-500 mb-3 uppercase tracking-wide">
                    FROM (SUPPLIER)
                  </h3>
                  <p className="font-bold text-lg text-black mb-1">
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
                  <h3 className="font-bold text-xs text-gray-500 mb-3 uppercase tracking-wide">
                    TO (BILL TO)
                  </h3>
                  <p className="font-bold text-lg text-black mb-1">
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
                <table className="w-full text-sm border-collapse min-w-150">
                  <thead>
                    <tr className="border-b border-gray-300 bg-gray-100">
                      <th className="text-left py-3 px-2 font-semibold text-black">
                        Description of Goods
                      </th>
                      <th className="text-center py-3 px-2 font-semibold w-28">
                        HSN/SAC
                      </th>
                      <th className="text-center py-3 px-2 font-semibold w-20">
                        Qty
                      </th>
                      <th className="text-center py-3 px-2 font-semibold w-20">
                        Unit
                      </th>
                      <th className="text-right py-3 px-2 font-semibold w-28">
                        Rate (₹)
                      </th>
                      <th className="text-right py-3 px-2 font-semibold w-32">
                        Amount (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50"
                      >
                        <td className="py-3 px-2 text-gray-900">
                          {item.productName}
                        </td>
                        <td className="text-center py-3 px-2 text-gray-700">
                          {item.productHsn || "—"}
                        </td>
                        <td className="text-center py-3 px-2 text-gray-700">
                          {item.quantity}
                        </td>
                        <td className="text-center py-3 px-2 text-gray-700 font-medium">
                          {item.unit}
                        </td>
                        <td className="text-right py-3 px-2 text-gray-700">
                          ₹{Number(item.price).toFixed(2)}
                        </td>
                        <td className="text-right py-3 px-2 font-medium text-black">
                          ₹{Number(item.total).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-8 sm:mt-10 space-y-6">
                  <div className="border border-gray-300 rounded-lg overflow-hidden w-full">
                    <div className="bg-gray-100 px-4 sm:px-6 py-3 font-semibold border-b border-gray-300 text-black">
                      Amount Summary
                    </div>
                    <div className="p-4 sm:p-6 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-700">Taxable Value</span>
                        <span className="font-medium">
                          ₹{(invoice.subtotal || 0).toFixed(2)}
                        </span>
                      </div>

                      {gstRate > 0 && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-gray-700">
                              CGST ({gstRate / 2}%)
                            </span>
                            <span className="font-medium">
                              ₹{cgst.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-700">
                              SGST / UTGST ({gstRate / 2}%)
                            </span>
                            <span className="font-medium">
                              ₹{sgst.toFixed(2)}
                            </span>
                          </div>
                        </>
                      )}

                      <div className="border-t border-gray-300 pt-3 flex justify-between font-bold text-base text-black">
                        <span>Total Amount</span>
                        <span>₹{(invoice.totalAmount || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-700 italic">
                    <p>
                      Amount in words:{" "}
                      <span className="font-semibold text-black not-italic">
                        Rupees{" "}
                        {Math.floor(invoice.totalAmount || 0).toLocaleString(
                          "en-IN",
                        )}{" "}
                        Only
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-300 bg-gray-50 px-4 sm:px-8 py-6 text-sm text-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-black mb-2">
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
                  <div className="text-left md:text-right pt-3 md:pt-0">
                    <p className="font-medium text-gray-800">
                      Thank you for your business!
                    </p>
                    <p className="mt-1 text-gray-600">
                      This is a computer-generated invoice and does not require
                      signature.
                    </p>
                  </div>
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

        /* Force all text colors */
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

        /* Force background colors */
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

        /* Force border colors */
        .invoice-container .border-gray-200 {
          border-color: #e5e7eb !important;
        }

        .invoice-container .border-gray-300,
        .invoice-container .border {
          border-color: #d1d5db !important;
        }

        /* Table specific */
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

        /* Override any CSS variable usage */
        .invoice-container,
        .invoice-container * {
          --tw-text-opacity: 1 !important;
          --tw-bg-opacity: 1 !important;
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
