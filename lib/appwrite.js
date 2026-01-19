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
  USERS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_ID,
  CUSTOMERS: process.env.NEXT_PUBLIC_APPWRITE_CUSTOMERS_COLLECTION_ID,
  PRODUCTS: process.env.NEXT_PUBLIC_APPWRITE_PRODUCTS_COLLECTION_ID,
  INVOICES: process.env.NEXT_PUBLIC_APPWRITE_INVOICES_COLLECTION_ID,
  INVOICE_ITEMS: process.env.NEXT_PUBLIC_APPWRITE_INVOICE_ITEMS_COLLECTION_ID,
};
