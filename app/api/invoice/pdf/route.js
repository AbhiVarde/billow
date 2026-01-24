import { NextResponse } from "next/server";
import { Client, Databases, Query } from "node-appwrite";
import { GST_STATE_CODES, PRODUCT_UNITS, numberToWords } from "@/app/contants";
import { renderToBuffer } from "@react-pdf/renderer";
import InvoicePDF from "@/components/InvoicePDF";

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

  if (!invoiceId) {
    return NextResponse.json({ error: "Invoice ID missing" }, { status: 400 });
  }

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

    const BUSINESS_STATE = userDoc?.state || "—";
    const customerState = customer?.state || "—";
    const isSameState = BUSINESS_STATE === customerState;

    const cgst = invoice.cgst || 0;
    const sgst = invoice.sgst || 0;
    const igst = invoice.igst || 0;
    const gstRate = itemsWithProducts[0]?.gstRate || 0;
    const supplierStateCode = GST_STATE_CODES[userDoc.state] || "—";
    const customerStateCode = GST_STATE_CODES[customer.state] || "—";

    // Generate PDF using @react-pdf/renderer
    const copyType = pdfType === "original" ? "Original" : null;
    const pdfBuffer = await renderToBuffer(
      <InvoicePDF
        invoice={invoice}
        customer={customer}
        userDoc={userDoc}
        invoiceItems={itemsWithProducts}
        cgst={cgst}
        sgst={sgst}
        igst={igst}
        isSameState={isSameState}
        gstRate={gstRate}
        supplierStateCode={supplierStateCode}
        customerStateCode={customerStateCode}
        copyType={copyType}
        pdfType={pdfType}
      />,
    );

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=${invoice.invoiceNumber || "invoice"}.pdf`,
      },
    });
  } catch (error) {
    console.error("PDF Error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF", details: error.message },
      { status: 500 },
    );
  }
}
