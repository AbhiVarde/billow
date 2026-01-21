import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { Client, Databases, Query } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;

const GST_STATE_CODES = {
  "Andhra Pradesh": "37",
  "Arunachal Pradesh": "12",
  Assam: "18",
  Bihar: "10",
  Chhattisgarh: "22",
  Goa: "30",
  Gujarat: "24",
  Haryana: "06",
  "Himachal Pradesh": "02",
  Jharkhand: "20",
  Karnataka: "29",
  Kerala: "32",
  "Madhya Pradesh": "23",
  Maharashtra: "27",
  Manipur: "14",
  Meghalaya: "17",
  Mizoram: "15",
  Nagaland: "13",
  Odisha: "21",
  Punjab: "03",
  Rajasthan: "08",
  Sikkim: "11",
  "Tamil Nadu": "33",
  Telangana: "36",
  Tripura: "16",
  "Uttar Pradesh": "09",
  Uttarakhand: "05",
  "West Bengal": "19",
  Delhi: "07",
  "Jammu and Kashmir": "01",
  Ladakh: "38",
  Chandigarh: "04",
  "Dadra and Nagar Haveli and Daman and Diu": "26",
  Lakshadweep: "31",
  Puducherry: "34",
  "Andaman and Nicobar Islands": "35",
};

const PRODUCT_UNITS = [
  "PCS",
  "KG",
  "GRAM",
  "LITER",
  "METER",
  "BOX",
  "DOZEN",
  "SET",
];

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

    const generateInvoiceHTML = (copyType) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 15px; }
    .invoice { max-width: 800px; margin: 0 auto; border: 1px solid #d1d5db; page-break-after: ${pdfType === "both" ? "always" : "auto"}; }
    .invoice:last-child { page-break-after: auto; }
    .header { border-bottom: 1px solid #d1d5db; padding: 20px 24px; display: flex; justify-content: space-between; }
    .header h1 { font-size: 24px; margin-bottom: 4px; }
    .header p { color: #4b5563; font-size: 12px; }
    .info-section { display: flex; border-bottom: 1px solid #d1d5db; }
    .info-box { flex: 1; padding: 20px 24px; }
    .info-box:first-child { border-right: 1px solid #d1d5db; }
    .info-box h3 { font-size: 10px; color: #6b7280; margin-bottom: 10px; text-transform: uppercase; font-weight: bold; letter-spacing: 0.05em; }
    .info-box .company-name { font-size: 15px; font-weight: bold; margin-bottom: 3px; color: #000; }
    .info-box p { font-size: 12px; margin: 2px 0; color: #374151; line-height: 1.4; }
    .info-box .details { margin-top: 12px; }
    .info-box .details p { font-size: 12px; margin: 2px 0; }
    .info-box .details span { font-weight: 500; }
    table { width: 100%; border-collapse: collapse; margin: 0; }
    thead { background: #f3f4f6; }
    th { padding: 10px 6px; text-align: left; font-size: 11px; border-bottom: 1px solid #d1d5db; font-weight: 600; color: #000; }
    th.center { text-align: center; }
    th.right { text-align: right; }
    td { padding: 10px 6px; font-size: 12px; border-bottom: 1px solid #e5e7eb; }
    td.center { text-align: center; }
    td.right { text-align: right; }
    tbody tr:hover { background: #f9fafb; }
    .table-container { padding: 20px 24px; }
    .summary { margin-top: 30px; border: 1px solid #d1d5db; border-radius: 8px; overflow: hidden; }
    .summary-header { background: #f3f4f6; padding: 10px 20px; font-weight: 600; border-bottom: 1px solid #d1d5db; color: #000; font-size: 13px; }
    .summary-body { padding: 18px 20px; }
    .summary-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 12px; color: #374151; }
    .summary-row span:last-child { font-weight: 500; }
    .summary-row.total { border-top: 1px solid #d1d5db; margin-top: 8px; padding-top: 10px; font-weight: bold; font-size: 14px; color: #000; }
    .amount-words { margin-top: 18px; font-size: 12px; color: #374151; font-style: italic; }
    .amount-words span { font-weight: 600; color: #000; font-style: normal; }
    .footer { border-top: 1px solid #d1d5db; padding: 18px 24px; background: #f9fafb; display: flex; justify-content: space-between; }
    .footer h4 { font-size: 13px; margin-bottom: 6px; font-weight: 600; color: #000; }
    .footer p { font-size: 12px; margin: 2px 0; color: #374151; }
    .footer .footer-left p span { font-weight: 500; }
    .footer-right { text-align: right; padding-top: 8px; }
    .footer-right p:first-child { font-weight: 500; color: #1f2937; }
    .footer-right p:last-child { margin-top: 3px; color: #4b5563; }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <h1>TAX INVOICE</h1>
        <p>GST Invoice under GST Act${copyType ? ` (${copyType.toUpperCase()})` : ""}</p>
      </div>
      <div style="text-align: right;">
        <p style="font-weight: 600; font-size: 16px; color: #000;">${invoice.invoiceNumber}</p>
        <p style="color: #4b5563; font-size: 12px;">Date: ${new Date(invoice.$createdAt).toLocaleDateString("en-IN")}</p>
      </div>
    </div>

    <div class="info-section">
      <div class="info-box">
        <h3>FROM (SUPPLIER)</h3>
        <div class="company-name">${userDoc.businessName}</div>
        <p>${userDoc.address || "—"}</p>
        <p>State: ${userDoc.state}</p>
        <p>Code: ${supplierStateCode}</p>
        <div class="details">
          <p><span>GSTIN:</span> ${userDoc.gstin}</p>
          <p><span>PAN:</span> ${userDoc.pan || "—"}</p>
          <p><span>Phone:</span> ${userDoc.phone || "—"}</p>
        </div>
      </div>
      <div class="info-box">
        <h3>TO (BILL TO)</h3>
        <div class="company-name">${customer.name}</div>
        <p>${customer.address || "—"}</p>
        <p>State: ${customer.state}</p>
        <p>Code: ${customerStateCode}</p>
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
            <th>Description of Goods</th>
            <th class="center" style="width: 112px;">HSN/SAC</th>
            <th class="center" style="width: 80px;">Qty</th>
            <th class="center" style="width: 80px;">Unit</th>
            <th class="right" style="width: 112px;">Rate (₹)</th>
            <th class="right" style="width: 128px;">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${itemsWithProducts
            .map(
              (item) => `
            <tr>
              <td style="color: #111827;">${item.productName}</td>
              <td class="center" style="color: #374151;">${item.productHsn || "—"}</td>
              <td class="center" style="color: #374151;">${item.quantity}</td>
              <td class="center" style="color: #374151; font-weight: 500;">${item.unit}</td>
              <td class="right" style="color: #374151;">₹${Number(item.price).toFixed(2)}</td>
              <td class="right" style="font-weight: 500; color: #000;">₹${Number(item.total).toFixed(2)}</td>
            </tr>
          `,
            )
            .join("")}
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
          <div class="summary-row total">
            <span>Total Amount</span>
            <span>₹${(invoice.totalAmount || 0).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div class="amount-words">
        Amount in words: <span>Rupees ${Math.floor(invoice.totalAmount || 0).toLocaleString("en-IN")} Only</span>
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
        <p>Thank you for your business!</p>
        <p>This is a computer-generated invoice and does not require signature.</p>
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

    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" },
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
