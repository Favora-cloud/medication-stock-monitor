export function calculateDailyUsage(
  dosagePerAdmin: number,
  dailyFrequency: number
) {
  return dosagePerAdmin * dailyFrequency;
}

export function calculateDaysRemaining(
  stockQuantity: number,
  dailyUsage: number
) {
  if (dailyUsage <= 0) return 0;
  return Math.floor(stockQuantity / dailyUsage);
}

export function calculateMedicationStatus(
  daysRemaining: number,
  criticalDays =  2,
  warningDays = 5
) {
  if (daysRemaining <= criticalDays) return "Critical";
  if (daysRemaining <= warningDays) return "Warning";
  return "Well Stocked";
}

export function calculateRunOutDate(daysRemaining: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysRemaining);
  return date.toLocaleDateString("en-GB",{
    day: "numeric",
    month: "short",
    year: "numeric",

  });
  
}

export function calculateVirtualStock(
  stockQuantity: number,
  dailyUsage: number,
  lastStockUpdateDate: string | null
) {
  if (!lastStockUpdateDate || dailyUsage <= 0) {
    return stockQuantity;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastUpdate = new Date(lastStockUpdateDate);
  lastUpdate.setHours(0, 0, 0, 0);

  const daysPassed = Math.floor(
    (today.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24)
  );

  const virtualStock = stockQuantity - daysPassed * dailyUsage;

  return Math.max(virtualStock, 0);
}


