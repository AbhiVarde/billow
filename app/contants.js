export const FEATURES = [
  {
    title: "Simple GST Sales Invoices",
    description:
      "Create clean, GST-compliant sales invoices without learning accounting software.",
  },
  {
    title: "Customers & Products",
    description:
      "Save customers and products once and reuse them for faster billing.",
  },
  {
    title: "CA-Friendly PDFs & Exports",
    description:
      "Download professional GST invoice PDFs and export data for your CA.",
  },
  {
    title: "Fast & Focused",
    description:
      "A distraction-free dashboard built only for quick sales billing.",
  },
];

export const STEPS = [
  {
    title: "Login",
    description: "Sign in to your Billow account to start billing.",
  },
  {
    title: "Add business details",
    description:
      "Set up your business and GST details once. No accounting setup required.",
  },
  {
    title: "Add customers & products",
    description:
      "Save customers and products so you don’t re-enter details every time.",
  },
  {
    title: "Create sales invoice",
    description:
      "Select a customer, add products, and create a GST-compliant sales invoice.",
  },
  {
    title: "Download or share",
    description:
      "Download the invoice PDF, share it with your customer, or export data for your CA.",
  },
];

export const FAQS = [
  {
    question: "What is Billow?",
    answer:
      "Billow is a simple tool for creating GST-compliant sales invoices, built for businesses that want billing without accounting complexity.",
  },
  {
    question: "Is Billow an accounting or ERP software like Tally or Busy?",
    answer:
      "No. Billow is focused only on sales invoices. It does not manage purchases, inventory, ledgers, or GST returns.",
  },
  {
    question: "Are invoices created with Billow legally valid?",
    answer:
      "Yes. Billow invoices follow GST requirements under Section 31 of the CGST Act and Rule 46 of the CGST Rules, making them legally valid.",
  },
  {
    question: "Is Billow government-approved?",
    answer:
      "There is no government approval for billing software. Legal validity depends on GST compliance, which Billow follows.",
  },
  {
    question: "Can I use Billow with Tally, Busy, or MCS?",
    answer:
      "Yes. Many users create sales invoices in Billow and continue using accounting software or their CA for purchases and GST filing.",
  },
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export const GST_STATE_CODES = {
  "Jammu and Kashmir": "01",
  Ladakh: "01",
  "Himachal Pradesh": "02",
  Punjab: "03",
  Chandigarh: "04",
  Uttarakhand: "05",
  Haryana: "06",
  Delhi: "07",
  Rajasthan: "08",
  "Uttar Pradesh": "09",
  Bihar: "10",
  Sikkim: "11",
  "Arunachal Pradesh": "12",
  Nagaland: "13",
  Manipur: "14",
  Mizoram: "15",
  Tripura: "16",
  Meghalaya: "17",
  Assam: "18",
  "West Bengal": "19",
  Jharkhand: "20",
  Odisha: "21",
  Chhattisgarh: "22",
  "Madhya Pradesh": "23",
  Gujarat: "24",
  "Dadra and Nagar Haveli and Daman and Diu": "26",
  Maharashtra: "27",
  Karnataka: "29",
  Goa: "30",
  Lakshadweep: "31",
  Kerala: "32",
  "Tamil Nadu": "33",
  Puducherry: "34",
  "Andaman and Nicobar Islands": "35",
  Telangana: "36",
  "Andhra Pradesh": "37",
};

export const BUSINESS_TYPES = [
  "Sole Proprietorship",
  "Partnership",
  "Limited Liability Partnership (LLP)",
  "Private Limited Company",
  "Public Limited Company",
  "Other",
];

export const PRODUCT_TYPES = ["Goods", "Services"];

export const PRODUCT_UNITS = [
  "PCS",
  "KG",
  "LITER",
  "METER",
  "BOX",
  "SET",
  "HOUR",
  "DAY",
];

export const PLAN_LIMITS = {
  FREE: {
    invoices: 5,
    customers: 5,
    products: 10,
  },
  PRO: {
    invoices: 25,
    customers: 50,
    products: 100,
  },
};

export const numberToWords = (num) => {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const teens = [
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  if (num === 0) return "Zero";

  const convert = (n) => {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000)
      return (
        ones[Math.floor(n / 100)] +
        " Hundred" +
        (n % 100 ? " " + convert(n % 100) : "")
      );
    if (n < 100000)
      return (
        convert(Math.floor(n / 1000)) +
        " Thousand" +
        (n % 1000 ? " " + convert(n % 1000) : "")
      );
    if (n < 10000000)
      return (
        convert(Math.floor(n / 100000)) +
        " Lakh" +
        (n % 100000 ? " " + convert(n % 100000) : "")
      );
    return (
      convert(Math.floor(n / 10000000)) +
      " Crore" +
      (n % 10000000 ? " " + convert(n % 10000000) : "")
    );
  };

  return convert(Math.floor(num));
};

export const formatIndianCompact = (num) => {
  if (num >= 10000000) {
    return (num / 10000000).toFixed(1).replace(/\.0$/, "") + " Cr";
  }
  if (num >= 100000) {
    return (num / 100000).toFixed(1).replace(/\.0$/, "") + " L";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + " K";
  }
  return num.toString();
};

export const PRICING_FEATURES = {
  free: [
    "Up to 5 GST invoices per month",
    "Up to 5 customers",
    "Up to 10 products",
    "1-time PDF download per invoice",
    "Essential tools for invoices, customers, and products",
    "No support",
  ],
  pro: [
    "Up to 25 GST invoices per month",
    "Up to 50 customers",
    "Up to 100 products",
    "Unlimited PDF downloads",
    "Advanced tools with powerful search and export",
    "Priority support",
  ],
};

export const GST_RATES = [0, 5, 12, 18, 28];
