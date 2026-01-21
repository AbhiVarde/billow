import { Client, Account, Databases } from "appwrite";

const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);
export { client };

export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
export const COLLECTIONS = {
  USERS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_USERS,
  CUSTOMERS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_CUSTOMERS,
  PRODUCTS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_PRODUCTS,
  INVOICES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_INVOICES,
  INVOICE_ITEMS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_INVOICE_ITEMS,
};
