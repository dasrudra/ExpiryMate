import type {
  ExpiryItem,
  ExpiryItemWithStatus,
  ExpiryStatus,
  ExpirySummary,
} from "../types";

const millisecondsPerDay = 24 * 60 * 60 * 1000;

const normalizeDate = (date: Date): Date => {
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);

  return normalizedDate;
};

export const getDaysUntilExpiry = (
  expiryDate: string,
  baseDate = new Date(),
): number => {
  const today = normalizeDate(baseDate);
  const targetDate = normalizeDate(new Date(expiryDate));

  return Math.ceil(
    (targetDate.getTime() - today.getTime()) / millisecondsPerDay,
  );
};

export const getExpiryStatus = (daysUntilExpiry: number): ExpiryStatus => {
  if (daysUntilExpiry < 0) {
    return "Expired";
  }

  if (daysUntilExpiry <= 14) {
    return "Urgent";
  }

  if (daysUntilExpiry <= 45) {
    return "Upcoming";
  }

  return "Safe";
};

export const enrichExpiryItem = (
  item: ExpiryItem,
  baseDate = new Date(),
): ExpiryItemWithStatus => {
  const daysUntilExpiry = getDaysUntilExpiry(item.expiryDate, baseDate);
  const status = getExpiryStatus(daysUntilExpiry);

  return {
    ...item,
    daysUntilExpiry,
    status,
  };
};

export const sortExpiryItems = (
  items: ExpiryItemWithStatus[],
): ExpiryItemWithStatus[] => {
  return [...items].sort((firstItem, secondItem) => {
    return firstItem.daysUntilExpiry - secondItem.daysUntilExpiry;
  });
};

export const buildExpirySummary = (
  items: ExpiryItemWithStatus[],
): ExpirySummary => {
  return items.reduce<ExpirySummary>(
    (summary, item) => {
      return {
        ...summary,
        [item.status.toLowerCase()]:
          summary[item.status.toLowerCase() as keyof ExpirySummary] + 1,
      };
    },
    {
      total: items.length,
      expired: 0,
      urgent: 0,
      upcoming: 0,
      safe: 0,
    },
  );
};

export const formatDaysLabel = (daysUntilExpiry: number): string => {
  if (daysUntilExpiry < 0) {
    const overdueDays = Math.abs(daysUntilExpiry);

    return `${overdueDays} day${overdueDays === 1 ? "" : "s"} overdue`;
  }

  if (daysUntilExpiry === 0) {
    return "Expires today";
  }

  return `${daysUntilExpiry} day${daysUntilExpiry === 1 ? "" : "s"} left`;
};
