import { NextResponse } from "next/server";
import { Client, Databases, Query } from "node-appwrite";
import { GST_STATE_CODES, PRODUCT_UNITS, numberToWords } from "@/app/contants";

import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import path from "path";

const isDev = process.env.NODE_ENV === "development";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const invoiceId = searchParams.get("id");
  const pdfType = searchParams.get("type") || "original";

  console.log("PDF Generation Started for:", invoiceId, "Type:", pdfType);

  if (!invoiceId) {
    return NextResponse.json({ error: "Invoice ID missing" }, { status: 400 });
  }

  let browser;

  try {
    const invoice = await databases.getDocument(
      DATABASE_ID,
      process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_INVOICES,
      invoiceId,
    );

    const customer = await databases.getDocument(
      DATABASE_ID,
      process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_CUSTOMERS,
      invoice.customerId,
    );

    const userDocs = await databases.listDocuments(
      DATABASE_ID,
      process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_USERS,
      [Query.equal("userId", invoice.userId)],
    );

    const userDoc = userDocs.documents[0];

    const itemsRes = await databases.listDocuments(
      DATABASE_ID,
      process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_INVOICE_ITEMS,
      [Query.equal("invoiceId", invoiceId)],
    );

    const itemsWithProducts = await Promise.all(
      itemsRes.documents.map(async (item) => {
        const product = await databases.getDocument(
          DATABASE_ID,
          process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_PRODUCTS,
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

    const cgst = invoice.gstAmount / 2;
    const sgst = invoice.gstAmount / 2;
    const gstRate = itemsWithProducts[0]?.gstRate || 0;
    const supplierStateCode = GST_STATE_CODES[userDoc.state] || "—";
    const customerStateCode = GST_STATE_CODES[customer.state] || "—";

    const hasDiscount = invoice.discountAmount > 0;
    const discountType = invoice.discountType || "PERCENT";
    const discountValue = invoice.discountValue || 0;
    const discountAmount = invoice.discountAmount || 0;

    const generateInvoiceHTML = (copyType) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    @page {
      size: A4;
      margin: 0;
    }
    
    html, body { 
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      width: 210mm;
      height: 297mm;
      overflow: visible;
    }
    
    .invoice { 
      width: 210mm;
      min-height: 297mm;
      margin: 0;
      padding: 0;
      page-break-after: ${pdfType === "both" ? "always" : "auto"}; 
      background: #fff;
      display: flex;
      flex-direction: column;
      position: relative;
    }
    .invoice:last-child { page-break-after: auto; }
    
    @media print {
      html, body {
        width: 210mm;
        height: auto;
        margin: 0;
        padding: 0;
      }
      .invoice {
        margin: 0;
        padding: 0;
        page-break-inside: avoid;
      }
      @page {
        margin: 0;
      }
    }
    
    /* Header */
    .header { 
      border-bottom: 1px solid #d1d5db; 
      padding: 20px 32px; 
      display: flex; 
      justify-content: space-between; 
      align-items: flex-start;
      flex-shrink: 0;
    }
    .header h1 { font-size: 26px; margin-bottom: 4px; color: #000; font-weight: bold; }
    .header p { color: #4b5563; font-size: 12px; margin-top: 2px; }
    .header-right { text-align: right; }
    .header-right .invoice-number { font-weight: 600; font-size: 16px; color: #000; margin-bottom: 2px; }
    .header-right .invoice-date { color: #4b5563; font-size: 12px; }
    
    /* Info Section */
    .info-section { 
      display: flex; 
      border-bottom: 1px solid #d1d5db;
      flex-shrink: 0;
    }
    .info-box { flex: 1; padding: 20px 32px; }
    .info-box:first-child { border-right: 1px solid #d1d5db; }
    .info-box h3 { font-size: 10px; color: #6b7280; margin-bottom: 12px; text-transform: uppercase; font-weight: bold; letter-spacing: 0.05em; }
    .info-box .company-name { font-size: 15px; font-weight: bold; margin-bottom: 4px; color: #000; line-height: 1.3; }
    .info-box .address { font-size: 12px; color: #374151; line-height: 1.5; margin-bottom: 4px; }
    .info-box .state-info { font-size: 12px; color: #374151; margin: 3px 0; }
    .info-box .details { margin-top: 14px; }
    .info-box .details p { font-size: 12px; margin: 3px 0; color: #374151; }
    .info-box .details span { font-weight: 500; color: #000; }
    
    /* Table Container */
    .table-container { 
      padding: 20px 32px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    
    /* Table Styles */
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 0;
      table-layout: fixed;
    }
    thead { background: #f3f4f6; }
    th { 
      padding: 10px 8px; 
      text-align: left; 
      font-size: 11px; 
      border-bottom: 1px solid #d1d5db; 
      font-weight: 600; 
      color: #000;
      white-space: nowrap;
    }
    th.center { text-align: center; }
    th.right { text-align: right; }
    
    td { 
      padding: 9px 8px; 
      font-size: 11px; 
      border-bottom: 1px solid #e5e7eb; 
      color: #374151;
      vertical-align: top;
    }
    td.center { text-align: center; }
    td.right { text-align: right; }
    td.product-name { 
      color: #111827; 
      font-weight: 400;
      word-wrap: break-word; 
      word-break: break-word;
      overflow-wrap: break-word;
      line-height: 1.4;
    }
    td.amount { font-weight: 500; color: #000; }
    
    tbody tr:hover { background: #f9fafb; }
    
    /* Prevent table rows from breaking across pages */
    tr { page-break-inside: avoid; }
    thead { display: table-header-group; }
    tfoot { display: table-footer-group; }
    
    /* Discount Row */
    tr.discount-row { border-top: 1px solid #d1d5db; }
    tr.discount-row td { 
      padding-top: 12px; 
      padding-bottom: 12px;
      font-weight: 500;
      font-size: 11px;
    }
    tr.discount-row td.discount-label { color: #374151; }
    tr.discount-row td.discount-amount { color: #dc2626; font-weight: 500; }
    
    /* Summary Box */
    .summary { 
      margin-top: 24px; 
      border: 1px solid #d1d5db; 
      border-radius: 6px; 
      overflow: hidden;
      flex-shrink: 0;
      page-break-inside: avoid;
    }
    .summary-header { 
      background: #f3f4f6; 
      padding: 12px 24px; 
      font-weight: 600; 
      border-bottom: 1px solid #d1d5db; 
      color: #000; 
      font-size: 13px; 
    }
    .summary-body { padding: 16px 24px; }
    .summary-row { 
      display: flex; 
      justify-content: space-between; 
      padding: 5px 0; 
      font-size: 12px; 
      color: #374151; 
    }
    .summary-row span:last-child { font-weight: 500; color: #000; }
    .summary-row.discount-summary { color: #dc2626; }
    .summary-row.discount-summary span { color: #dc2626; }
    .summary-row.discount-summary span:last-child { font-weight: 500; }
    .summary-row.total { 
      border-top: 0.5px solid #d1d5db; 
      margin-top: 10px; 
      padding-top: 12px; 
      font-weight: bold; 
      font-size: 14px; 
      color: #000; 
    }
    
    /* Amount in Words */
    .amount-words { 
      margin-top: 16px; 
      font-size: 12px; 
      color: #374151; 
      font-style: italic; 
      line-height: 1.5;
      flex-shrink: 0;
      page-break-inside: avoid;
    }
    .amount-words span { font-weight: 600; color: #000; font-style: normal; }
    
    /* Footer */
    .footer { 
      border-top: 1px solid #d1d5db; 
      padding: 20px 32px; 
      background: #f9fafb; 
      display: flex; 
      justify-content: space-between;
      flex-shrink: 0;
      margin-top: auto;
      page-break-inside: avoid;
    }
    .footer h4 { font-size: 13px; margin-bottom: 8px; font-weight: 600; color: #000; }
    .footer p { font-size: 11px; margin: 3px 0; color: #374151; line-height: 1.5; }
    .footer .footer-left p span { font-weight: 500; color: #000; }
    .footer-right { text-align: left; padding-top: 2px; max-width: 340px; }
    .footer-right p:first-child { font-weight: 500; color: #1f2937; }
    .footer-right p:last-child { margin-top: 4px; color: #4b5563; font-size: 10px; }
    
    /* Signature Section */
    .signature-section {
      padding: 20px 32px;
      border-top: 1px solid #d1d5db;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-shrink: 0;
      page-break-inside: avoid;
    }
    .signature-left p {
      font-size: 12px;
      font-weight: 600;
      color: #000;
    }
    .signature-right {
      text-align: right;
    }
    .signature-space {
      height: 60px;
      width: 150px;
    }
    .signature-right p {
      font-size: 10px;
      color: #6b7280;
      margin-top: 8px;
    }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <h1>TAX INVOICE</h1>
        <p>GST Invoice under GST Act${copyType ? ` (${copyType.toUpperCase()})` : ""}</p>
      </div>
      <div class="header-right">
        <div class="invoice-number">${invoice.invoiceNumber}</div>
        <div class="invoice-date">Date: ${new Date(invoice.$createdAt).toLocaleDateString("en-IN")}</div>
      </div>
    </div>

    <div class="info-section">
      <div class="info-box">
        <h3>FROM (SUPPLIER)</h3>
        <div class="company-name">${userDoc.businessName}</div>
        <div class="address">${userDoc.address || "—"}</div>
        <div class="state-info">State: ${userDoc.state}</div>
        <div class="state-info">Code: ${supplierStateCode}</div>
        <div class="details">
          <p><span>GSTIN:</span> ${userDoc.gstin}</p>
          <p><span>PAN:</span> ${userDoc.pan || "—"}</p>
          <p><span>Phone:</span> ${userDoc.phone || "—"}</p>
        </div>
      </div>
      <div class="info-box">
        <h3>TO (BILL TO)</h3>
        <div class="company-name">${customer.name}</div>
        <div class="address">${customer.address || "—"}</div>
        <div class="state-info">State: ${customer.state}</div>
        <div class="state-info">Code: ${customerStateCode}</div>
        <div class="details">
          <p><span>GSTIN:</span> ${customer.gstin || "Unregistered"}</p>
          <p><span>PAN:</span> ${customer.pan || "—"}</p>
          <p><span>Phone:</span> ${customer.phone || "—"}</p>
        </div>
      </div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th style="width: 35%;">Description of Goods</th>
            <th class="center" style="width: 12%;">HSN/SAC</th>
            <th class="center" style="width: 8%;">Qty</th>
            <th class="center" style="width: 8%;">Unit</th>
            <th class="right" style="width: 12%;">Rate (₹)</th>
            <th class="center" style="width: 10%;">GST %</th>
            <th class="right" style="width: 15%;">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${itemsWithProducts
            .map(
              (item) => `
            <tr>
              <td class="product-name">${item.productName}</td>
              <td class="center">${item.productHsn || "—"}</td>
              <td class="center">${item.quantity}</td>
              <td class="center" style="font-weight: 500;">${item.unit}</td>
              <td class="right">₹${Number(item.price).toFixed(2)}</td>
              <td class="center">${item.gstRate}%</td>
              <td class="right amount">₹${Number(item.total).toFixed(2)}</td>
            </tr>
          `,
            )
            .join("")}
          ${
            hasDiscount
              ? `
            <tr class="discount-row">
              <td colspan="6" class="right discount-label">
                Discount ${discountType === "PERCENT" ? `(${discountValue}%)` : "(Flat)"}
              </td>
              <td class="right discount-amount">
                −₹${discountAmount.toFixed(2)}
              </td>
            </tr>
          `
              : ""
          }
        </tbody>
      </table>

      <div class="summary">
        <div class="summary-header">Amount Summary</div>
        <div class="summary-body">
          <div class="summary-row">
            <span>Taxable Value</span>
            <span>₹${(invoice.subtotal || 0).toFixed(2)}</span>
          </div>
          ${
            gstRate > 0
              ? `
          <div class="summary-row">
            <span>CGST (${gstRate / 2}%)</span>
            <span>₹${cgst.toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>SGST / UTGST (${gstRate / 2}%)</span>
            <span>₹${sgst.toFixed(2)}</span>
          </div>
        `
              : ""
          }
          ${
            hasDiscount
              ? `
          <div class="summary-row discount-summary">
            <span>Discount ${discountType === "PERCENT" ? `(${discountValue}%)` : "(Flat)"}</span>
            <span>−₹${discountAmount.toFixed(2)}</span>
          </div>
        `
              : ""
          }
          <div class="summary-row total">
            <span>Total Amount</span>
            <span>₹${(invoice.totalAmount || 0).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div class="amount-words">
        Amount in words: <span>Rupees ${numberToWords(invoice.totalAmount || 0)} Only</span>
      </div>
    </div>

    <div class="footer">
      <div class="footer-left">
        <h4>Bank Details</h4>
        <p><span>Bank Name:</span> ${userDoc.bankName || "—"}</p>
        <p><span>A/c No.:</span> ${userDoc.bankAccountNo || "—"}</p>
        <p><span>IFSC:</span> ${userDoc.bankIfsc || "—"}</p>
      </div>
      <div class="footer-right">
        <h4>Terms & Conditions</h4>
        <p style="margin-bottom: 4px;">i. Goods once sold will not be taken back or exchanged.</p>
        <p style="margin-bottom: 4px;">ii. Subject to ${userDoc.state} jurisdiction only.</p>
        <p style="margin-bottom: 4px;">iii. E. & O.E. (Errors and Omissions Excepted).</p>
        <p style="font-size: 10px; color: #6b7280; margin-top: 6px;">This is a computer-generated invoice and does not require signature.</p>
      </div>
    </div>

    <div class="signature-section">
      <div class="signature-left">
        <p>For ${userDoc.businessName}</p>
      </div>
      <div class="signature-right">
        <div class="signature-space"></div>
        <p>Authorized Signatory</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

    const htmlContent =
      pdfType === "both"
        ? generateInvoiceHTML("Original") + generateInvoiceHTML("Duplicate")
        : generateInvoiceHTML(pdfType === "original" ? "Original" : null);

    if (isDev) {
      const puppeteerRegular = await import("puppeteer");
      browser = await puppeteerRegular.default.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
    } else {
      // Critical: Set graphics mode to prevent freezing
      if (typeof chromium.setGraphicsMode === "function") {
        chromium.setGraphicsMode(false);
      }

      // Get executable path and set library path
      const executablePath = await chromium.executablePath();
      const execDir = path.dirname(executablePath);

      // CRITICAL: Set LD_LIBRARY_PATH so Chromium can find libraries
      process.env.LD_LIBRARY_PATH = execDir;

      browser = await puppeteer.launch({
        args: chromium.args,
        defaultViewport: chromium.defaultViewport,
        executablePath,
        headless: chromium.headless,
      });
    }

    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0mm", bottom: "0mm", left: "0mm", right: "0mm" },
      preferCSSPageSize: true,
    });

    await browser.close();

    console.log("PDF Generated Successfully");

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=${invoice.invoiceNumber || "invoice"}.pdf`,
      },
    });
  } catch (error) {
    console.error("PDF Error:", error);
    if (browser) await browser.close();
    return NextResponse.json(
      { error: "Failed to generate PDF", details: error.message },
      { status: 500 },
    );
  }
}
