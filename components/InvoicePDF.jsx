import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { numberToWords } from "@/app/contants";

const styles = StyleSheet.create({
  page: { padding: 20, fontSize: 10 },
  header: {
    marginBottom: 12,
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 6,
  },
  title: { fontSize: 20, fontWeight: "normal", marginBottom: 2 },
  subtitle: { fontSize: 10, color: "#6b7280" },
  headerRight: { textAlign: "right" },
  invoiceNumber: { fontSize: 13, fontWeight: "medium" },
  invoiceDate: { fontSize: 10, color: "#6b7280", marginTop: 2 },
  infoSection: {
    flexDirection: "row",
    marginBottom: 12,
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 12,
  },
  infoBox: { flex: 1, paddingRight: 10 },
  sectionTitle: {
    fontSize: 9,
    color: "#6b7280",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  companyName: { fontSize: 12, fontWeight: "medium", marginBottom: 2 },
  text: { fontSize: 10, color: "#374151", marginBottom: 1.5 },
  table: { marginTop: 12 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    padding: 5,
    borderBottom: "1px solid #d1d5db",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #e5e7eb",
    padding: 5,
  },
  tableHeaderText: { fontSize: 9, fontWeight: "medium" },
  tableText: { fontSize: 9 },
  col1: { width: "35%" },
  col2: { width: "12%", textAlign: "center" },
  col3: { width: "8%", textAlign: "center" },
  col4: { width: "8%", textAlign: "center" },
  col5: { width: "12%", textAlign: "right" },
  col6: { width: "10%", textAlign: "center" },
  col7: { width: "15%", textAlign: "right" },
  summary: { marginTop: 12, border: "1px solid #d1d5db", borderRadius: 4 },
  summaryHeader: {
    backgroundColor: "#f3f4f6",
    padding: 8,
    borderBottom: "1px solid #d1d5db",
    fontWeight: "medium",
    fontSize: 11,
  },
  summaryBody: { padding: 10 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 2.5,
    fontSize: 10,
  },
  summaryTotal: {
    borderTop: "1px solid #d1d5db",
    marginTop: 6,
    paddingTop: 6,
    fontWeight: "medium",
    fontSize: 11,
  },
  amountWords: {
    marginTop: 10,
    fontSize: 10,
    color: "#374151",
  },
  footer: {
    marginTop: 12,
    borderTop: "1px solid #d1d5db",
    paddingTop: 12,
    backgroundColor: "#f9fafb",
    padding: 12,
  },
  footerSection: { flexDirection: "row", justifyContent: "space-between" },
  footerTitle: { fontSize: 10, fontWeight: "medium", marginBottom: 5 },
  footerText: { fontSize: 9, marginBottom: 1.5 },
  bold: { fontWeight: "medium" },
  signature: {
    marginTop: 12,
    borderTop: "1px solid #d1d5db",
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  signatureText: { fontSize: 10, fontWeight: "medium" },
  signatureSpace: { height: 45, width: 110 },
  signatureLabel: { fontSize: 9, color: "#6b7280", marginTop: 5 },
});

const InvoicePage = ({
  invoice,
  customer,
  userDoc,
  invoiceItems,
  cgst,
  sgst,
  igst,
  isSameState,
  gstRate,
  supplierStateCode,
  customerStateCode,
  copyType,
}) => (
  <Page size="A4" style={styles.page}>
    {/* Header */}
    <View style={styles.header}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <View>
          <Text style={styles.title}>TAX INVOICE</Text>
          <Text style={styles.subtitle}>
            GST Invoice under GST Act
            {copyType ? ` (${copyType.toUpperCase()})` : ""}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          <Text style={styles.invoiceDate}>
            Date: {new Date(invoice.$createdAt).toLocaleDateString("en-IN")}
          </Text>
        </View>
      </View>
    </View>

    {/* Info Section */}
    <View style={styles.infoSection}>
      <View style={styles.infoBox}>
        <Text style={styles.sectionTitle}>FROM (SUPPLIER)</Text>
        <Text style={styles.companyName}>{userDoc.businessName}</Text>
        <Text style={styles.text}>{userDoc.address || "—"}</Text>
        <Text style={styles.text}>State: {userDoc.state}</Text>
        <Text style={styles.text}>Code: {supplierStateCode}</Text>
        <View style={{ marginTop: 8 }}>
          <Text style={styles.text}>
            <Text style={styles.bold}>GSTIN:</Text> {userDoc.gstin}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>PAN:</Text> {userDoc.pan || "—"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>Phone:</Text> {userDoc.phone || "—"}
          </Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.sectionTitle}>TO (BILL TO)</Text>
        <Text style={styles.companyName}>{customer.name}</Text>
        <Text style={styles.text}>{customer.address || "—"}</Text>
        <Text style={styles.text}>State: {customer.state}</Text>
        <Text style={styles.text}>Code: {customerStateCode}</Text>
        <View style={{ marginTop: 8 }}>
          <Text style={styles.text}>
            <Text style={styles.bold}>GSTIN:</Text>{" "}
            {customer.gstin || "Unregistered"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>PAN:</Text> {customer.pan || "—"}
          </Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>Phone:</Text> {customer.phone || "—"}
          </Text>
        </View>
      </View>
    </View>

    {/* Table */}
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <Text style={[styles.col1, styles.tableHeaderText]}>
          Description of Goods
        </Text>
        <Text style={[styles.col2, styles.tableHeaderText]}>HSN/SAC</Text>
        <Text style={[styles.col3, styles.tableHeaderText]}>Qty</Text>
        <Text style={[styles.col4, styles.tableHeaderText]}>Unit</Text>
        <Text style={[styles.col5, styles.tableHeaderText]}>Rate (Rs.)</Text>
        <Text style={[styles.col6, styles.tableHeaderText]}>GST %</Text>
        <Text style={[styles.col7, styles.tableHeaderText]}>Amount (Rs.)</Text>
      </View>

      {invoiceItems.map((item, index) => (
        <View key={index} style={styles.tableRow}>
          <Text style={[styles.col1, styles.tableText]}>
            {item.productName}
          </Text>
          <Text style={[styles.col2, styles.tableText]}>
            {item.productHsn || "—"}
          </Text>
          <Text style={[styles.col3, styles.tableText]}>{item.quantity}</Text>
          <Text
            style={[styles.col4, styles.tableText, { fontWeight: "medium" }]}
          >
            {item.unit}
          </Text>
          <Text style={[styles.col5, styles.tableText]}>
            Rs. {Number(item.price).toFixed(2)}
          </Text>
          <Text style={[styles.col6, styles.tableText]}>{item.gstRate}%</Text>
          <Text
            style={[styles.col7, styles.tableText, { fontWeight: "medium" }]}
          >
            Rs. {Number(item.total).toFixed(2)}
          </Text>
        </View>
      ))}

      {invoice.discountAmount > 0 && (
        <View style={[styles.tableRow, { borderTop: "1px solid #d1d5db" }]}>
          <Text
            style={[styles.tableText, { width: "85%", textAlign: "right" }]}
          >
            Discount (
            {invoice.discountType === "PERCENT"
              ? `${invoice.discountValue}%`
              : "Flat"}
            )
          </Text>
          <Text
            style={[
              styles.col7,
              styles.tableText,
              { color: "#dc2626", fontWeight: "medium" },
            ]}
          >
            -Rs. {invoice.discountAmount.toFixed(2)}
          </Text>
        </View>
      )}
    </View>

    {/* Summary */}
    <View style={styles.summary}>
      <Text style={styles.summaryHeader}>Amount Summary</Text>
      <View style={styles.summaryBody}>
        <View style={styles.summaryRow}>
          <Text>Taxable Value</Text>
          <Text style={{ fontWeight: "medium" }}>
            Rs. {(invoice.subtotal || 0).toFixed(2)}
          </Text>
        </View>
        {gstRate > 0 && (
          <>
            {isSameState ? (
              <>
                <View style={styles.summaryRow}>
                  <Text>CGST ({gstRate / 2}%)</Text>
                  <Text style={{ fontWeight: "medium" }}>
                    Rs. {cgst.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text>SGST / UTGST ({gstRate / 2}%)</Text>
                  <Text style={{ fontWeight: "medium" }}>
                    Rs. {sgst.toFixed(2)}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.summaryRow}>
                <Text>IGST ({gstRate}%)</Text>
                <Text style={{ fontWeight: "medium" }}>
                  Rs. {igst.toFixed(2)}
                </Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={{ fontWeight: "medium" }}>Total GST</Text>
              <Text style={{ fontWeight: "medium" }}>
                Rs. {(invoice.gstAmount || 0).toFixed(2)}
              </Text>
            </View>
          </>
        )}
        <View style={[styles.summaryRow, styles.summaryTotal]}>
          <Text>Grand Total</Text>
          <Text>Rs. {(invoice.totalAmount || 0).toFixed(2)}</Text>
        </View>
      </View>
    </View>

    {/* Amount in Words */}
    <View style={styles.amountWords}>
      <Text>
        Amount in words:{" "}
        <Text style={{ fontWeight: "medium", fontStyle: "normal" }}>
          Rupees{" "}
          {invoice.totalAmount ? numberToWords(invoice.totalAmount) : "Zero"}{" "}
          Only
        </Text>
      </Text>
    </View>

    {/* Footer */}
    <View style={styles.footer}>
      <View style={styles.footerSection}>
        <View>
          <Text style={styles.footerTitle}>Bank Details</Text>
          <Text style={styles.footerText}>
            <Text style={styles.bold}>Bank Name:</Text>{" "}
            {userDoc.bankName || "—"}
          </Text>
          <Text style={styles.footerText}>
            <Text style={styles.bold}>A/c No.:</Text>{" "}
            {userDoc.bankAccountNo || "—"}
          </Text>
          <Text style={styles.footerText}>
            <Text style={styles.bold}>IFSC:</Text> {userDoc.bankIfsc || "—"}
          </Text>
        </View>
        <View style={{ maxWidth: 220 }}>
          <Text style={styles.footerTitle}>Terms & Conditions</Text>
          <Text style={styles.footerText}>
            i. Goods once sold will not be taken back.
          </Text>
          <Text style={styles.footerText}>
            ii. Subject to {userDoc.state} jurisdiction only.
          </Text>
          <Text style={styles.footerText}>iii. E. & O.E.</Text>
          <Text style={{ fontSize: 8, color: "#6b7280", marginTop: 4 }}>
            This is a computer-generated invoice and does not require signature.
          </Text>
        </View>
      </View>
    </View>

    {/* Signature Section */}
    <View style={styles.signature}>
      <View>
        <Text style={styles.signatureText}>For {userDoc.businessName}</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <View style={styles.signatureSpace}></View>
        <Text style={styles.signatureLabel}>Authorized Signatory</Text>
      </View>
    </View>
  </Page>
);

const InvoicePDF = ({
  invoice,
  customer,
  userDoc,
  invoiceItems,
  cgst,
  sgst,
  igst,
  isSameState,
  gstRate,
  supplierStateCode,
  customerStateCode,
  copyType,
  pdfType,
}) => (
  <Document>
    <InvoicePage
      invoice={invoice}
      customer={customer}
      userDoc={userDoc}
      invoiceItems={invoiceItems}
      cgst={cgst}
      sgst={sgst}
      igst={igst}
      isSameState={isSameState}
      gstRate={gstRate}
      supplierStateCode={supplierStateCode}
      customerStateCode={customerStateCode}
      copyType={copyType}
    />
    {pdfType === "both" && (
      <InvoicePage
        invoice={invoice}
        customer={customer}
        userDoc={userDoc}
        invoiceItems={invoiceItems}
        cgst={cgst}
        sgst={sgst}
        igst={igst}
        isSameState={isSameState}
        gstRate={gstRate}
        supplierStateCode={supplierStateCode}
        customerStateCode={customerStateCode}
        copyType={copyType}
      />
    )}
  </Document>
);

export default InvoicePDF;
