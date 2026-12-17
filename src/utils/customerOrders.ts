const CUSTOMER_ORDERS_KEY = "nesta-customer-orders";
const LEGACY_ORDERS_KEY = "nesta-orders";

function parseOrders(key: string): unknown[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function matchesCustomerEmail(value: unknown, email: string): boolean {
  if (!value || typeof value !== "object") return false;

  const customer = (value as { customer?: unknown }).customer;
  if (!customer || typeof customer !== "object") return false;

  const orderEmail = (customer as { email?: unknown }).email;
  return (
    typeof orderEmail === "string" &&
    orderEmail.trim().toLowerCase() === email.trim().toLowerCase()
  );
}

export function getCustomerOrdersKey(userId: string): string {
  return `${CUSTOMER_ORDERS_KEY}:${userId}`;
}

export function readCustomerOrders(
  userId: string,
  email: string,
): unknown[] {
  const customerOrdersKey = getCustomerOrdersKey(userId);
  const savedOrders = parseOrders(customerOrdersKey);

  if (savedOrders !== null) return savedOrders;

  const legacyUserOrders = parseOrders(`${LEGACY_ORDERS_KEY}:${userId}`);
  const migratedOrders =
    legacyUserOrders ??
    (parseOrders(LEGACY_ORDERS_KEY) ?? []).filter((order) =>
      matchesCustomerEmail(order, email),
    );

  try {
    localStorage.setItem(customerOrdersKey, JSON.stringify(migratedOrders));
  } catch (error) {
    console.error("Không thể tách lịch sử đơn hàng khách hàng:", error);
  }

  return migratedOrders;
}
