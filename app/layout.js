import { Plus_Jakarta_Sans, Fira_Code } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/auth-context";
import { Analytics } from "@vercel/analytics/next";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  preload: true,
  variable: "--font-sans-base",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: true,
  variable: "--font-mono-base",
});

export const metadata = {
  title: {
    default: "Billow",
    template: "%s // Billow",
  },
  description:
    "Billow helps vendors create GST-compliant invoices easily. No accounting knowledge required.",
  applicationName: "Billow",
  keywords: [
    "GST invoice",
    "GST billing",
    "invoice generator",
    "vendor billing",
    "simple GST software",
  ],
  openGraph: {
    title: "Billow // Simple GST Invoicing",
    description:
      "Create GST-compliant invoices in minutes. Built for vendors, not accountants.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Billow – Simple GST Invoicing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Billow // Simple GST Invoicing",
    description:
      "Simple GST invoice creation for vendors. No accounting knowledge needed.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} ${firaCode.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            <Toaster position="bottom-right" />
          </AuthProvider>
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
