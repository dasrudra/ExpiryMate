import type { ExpiryBackup, ExpiryItem, ExpiryItemInput } from "../types";

const storageKey = "expirymate.items.v1";

const createId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `expiry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const isBrowserStorageAvailable = (): boolean => {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
};

const isExpiryItem = (value: unknown): value is ExpiryItem => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.category === "string" &&
    typeof item.expiryDate === "string" &&
    typeof item.notes === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.updatedAt === "string"
  );
};

const parseStoredItems = (rawValue: string | null): ExpiryItem[] => {
  if (rawValue === null) {
    return [];
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter(isExpiryItem);
  } catch {
    return [];
  }
};

export const loadExpiryItems = (): ExpiryItem[] => {
  if (!isBrowserStorageAvailable()) {
    return [];
  }

  return parseStoredItems(window.localStorage.getItem(storageKey));
};

export const saveExpiryItems = (items: ExpiryItem[]): void => {
  if (!isBrowserStorageAvailable()) {
    return;
  }

  window.localStorage.setItem(storageKey, JSON.stringify(items));
};

export const createExpiryItem = (input: ExpiryItemInput): ExpiryItem => {
  const timestamp = new Date().toISOString();

  return {
    id: createId(),
    title: input.title.trim(),
    category: input.category,
    expiryDate: input.expiryDate,
    notes: input.notes.trim(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
};

export const addExpiryItem = (input: ExpiryItemInput): ExpiryItem[] => {
  const existingItems = loadExpiryItems();
  const nextItems = [createExpiryItem(input), ...existingItems];

  saveExpiryItems(nextItems);

  return nextItems;
};

export const updateExpiryItem = (
  itemId: string,
  input: ExpiryItemInput,
): ExpiryItem[] => {
  const existingItems = loadExpiryItems();
  const nextItems = existingItems.map((item) => {
    if (item.id !== itemId) {
      return item;
    }

    return {
      ...item,
      title: input.title.trim(),
      category: input.category,
      expiryDate: input.expiryDate,
      notes: input.notes.trim(),
      updatedAt: new Date().toISOString(),
    };
  });

  saveExpiryItems(nextItems);

  return nextItems;
};

export const deleteExpiryItem = (itemId: string): ExpiryItem[] => {
  const nextItems = loadExpiryItems().filter((item) => item.id !== itemId);

  saveExpiryItems(nextItems);

  return nextItems;
};

export const clearExpiryItems = (): void => {
  if (!isBrowserStorageAvailable()) {
    return;
  }

  window.localStorage.removeItem(storageKey);
};

export const createExpiryBackup = (): ExpiryBackup => {
  return {
    app: "ExpiryMate",
    version: 1,
    exportedAt: new Date().toISOString(),
    items: loadExpiryItems(),
  };
};

export const importExpiryBackup = (backup: ExpiryBackup): ExpiryItem[] => {
  const importedItems = backup.items.filter(isExpiryItem);

  saveExpiryItems(importedItems);

  return importedItems;
};

export const getExpiryStorageKey = (): string => {
  return storageKey;
};
