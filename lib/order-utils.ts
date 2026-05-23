export function isDeliveryOverdue(
  expectedDeliveryDate: string | null,
  orderStatus: string
) {
  if (!expectedDeliveryDate) return false;
  if (orderStatus === "Delivered") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expectedDate = new Date(expectedDeliveryDate);
  expectedDate.setHours(0, 0, 0, 0);

  return expectedDate < today;
}

export function isDeliveryDueToday(expectedDeliveryDate: string | null) {
  if (!expectedDeliveryDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expectedDate = new Date(expectedDeliveryDate);
  expectedDate.setHours(0, 0, 0, 0);

  return expectedDate.getTime() === today.getTime();
}
