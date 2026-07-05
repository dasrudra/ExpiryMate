export const expiryCategories = [
  "Passport",
  "Visa",
  "Licence",
  "Insurance",
  "Warranty",
  "Certificate",
  "Subscription",
  "Other",
] as const;

export type ExpiryCategory = (typeof expiryCategories)[number];

export type ExpiryStatus = "Expired" | "Urgent" | "Upcoming" | "Safe";

export interface ExpiryItem {
  id: string;
  title: string;
  category: ExpiryCategory;
  expiryDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpiryItemInput {
  title: string;
  category: ExpiryCategory;
  expiryDate: string;
  notes: string;
}

export interface ExpiryItemWithStatus extends ExpiryItem {
  daysUntilExpiry: number;
  status: ExpiryStatus;
}

export interface ExpirySummary {
  total: number;
  expired: number;
  urgent: number;
  upcoming: number;
  safe: number;
}

export interface ExpiryBackup {
  app: "ExpiryMate";
  version: 1;
  exportedAt: string;
  items: ExpiryItem[];
}
