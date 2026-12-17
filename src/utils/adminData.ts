import { products } from "../data/products";

export const ADMIN_STORAGE_KEYS = {
  customers: "nesta-admin-customers",
  orders: "nesta-admin-orders",
  products: "nesta-admin-products",
  stock: "nesta-admin-stock",
  employees: "nesta-admin-employees",
  articles: "nesta-admin-articles",
  adminProfile: "nesta-admin-profile",
} as const;

export type AdminCustomerStatus = "active" | "inactive";

export type AdminCustomerDeactivationRecord = {
  reason: string;
  deactivatedAt: string;
  reactivatedAt?: string;
};

export type AdminCustomer = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status?: AdminCustomerStatus;
  deactivationReason?: string;
  deactivatedAt?: string;
  lastReactivatedAt?: string;
  deactivationHistory?: AdminCustomerDeactivationRecord[];
};

export type CustomerInfo = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  ward: string;
  address: string;
  note: string;
};

export type OrderItem = {
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
};

export type OrderStatus =
  | "Đã tiếp nhận"
  | "Đang xử lý"
  | "Đang giao hàng"
  | "Đã hoàn thành"
  | "Đã hủy";

export type AdminOrder = {
  id: string;
  createdAt: string;
  customer: CustomerInfo;
  paymentMethod: "cod" | "bank";
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  cancellationReason?: string;
  cancelledAt?: string;
};

export type AdminEmployee = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  status: "Đang làm việc" | "Tạm nghỉ" | "Đã nghỉ việc";
  createdAt: string;
};

export type AdminArticle = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  status: "Bản nháp" | "Đã xuất bản";
  createdAt: string;
  updatedAt: string;
};

export type AdminProfile = {
  fullName: string;
  email: string;
  phone: string;
  position: string;
};

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("adminDataUpdated"));
    return true;
  } catch {
    return false;
  }
}

const ADMIN_SEED_MARKER_KEY = "nesta-admin-seed-v1";

export function ensureAdminSeedData(): void {
  if (localStorage.getItem(ADMIN_SEED_MARKER_KEY)) return;

  const customers: AdminCustomer[] = [
    ["Nguyễn Minh Anh", "minhanh@gmail.com", "0901 234 567"],
    ["Trần Quốc Bảo", "quocbao@gmail.com", "0902 345 678"],
    ["Lê Thu Hà", "thuha@gmail.com", "0903 456 789"],
    ["Phạm Đức Long", "duclong@gmail.com", "0904 567 890"],
    ["Võ Ngọc Hân", "ngochan@gmail.com", "0905 678 901"],
    ["Đỗ Thanh Tùng", "thanhtung@gmail.com", "0906 789 012"],
    ["Hoàng Mỹ Linh", "mylinh@gmail.com", "0907 890 123"],
    ["Bùi Gia Huy", "giahuy@gmail.com", "0908 901 234"],
    ["Đặng Khánh Vy", "khanhvy@gmail.com", "0909 012 345"],
    ["Ngô Anh Khoa", "anhkhoa@gmail.com", "0910 123 456"],
  ].map(([fullName, email, phone], index) => ({
    id: `customer-demo-${index + 1}`,
    fullName,
    email,
    phone,
    status: index === 8 ? "inactive" : "active",
  }));

  const employeeNames = [
    ["Nguyễn Thị Mai", "mai.nesta@gmail.com", "0911 234 567", "Quản trị viên", "Quản lý"],
    ["Trần Văn Hùng", "hung.nesta@gmail.com", "0912 345 678", "Nhân viên bán hàng", "Kinh doanh"],
    ["Lê Minh Châu", "chau.nesta@gmail.com", "0913 456 789", "Chuyên viên tư vấn", "Kinh doanh"],
    ["Phạm Anh Tuấn", "tuan.nesta@gmail.com", "0914 567 890", "Nhân viên kho", "Kho vận"],
    ["Võ Thảo Nhi", "nhi.nesta@gmail.com", "0915 678 901", "Kế toán", "Tài chính"],
    ["Đỗ Bảo Nam", "nam.nesta@gmail.com", "0916 789 012", "Nhân viên CSKH", "Dịch vụ"],
    ["Hoàng Diệu Anh", "dieuanh.nesta@gmail.com", "0917 890 123", "Thiết kế nội thất", "Thiết kế"],
    ["Bùi Minh Khang", "khang.nesta@gmail.com", "0918 901 234", "Quản lý kho", "Kho vận"],
    ["Đặng Thanh Thảo", "thao.nesta@gmail.com", "0919 012 345", "Marketing Executive", "Marketing"],
    ["Ngô Quốc Vinh", "vinh.nesta@gmail.com", "0920 123 456", "Nhân viên giao hàng", "Kho vận"],
  ];

  const employees: AdminEmployee[] = employeeNames.map(
    ([fullName, email, phone, position, department], index) => ({
      id: `employee-demo-${index + 1}`,
      fullName,
      email,
      phone,
      position,
      department,
      status: index === 7 ? "Tạm nghỉ" : index === 9 ? "Đã nghỉ việc" : "Đang làm việc",
      createdAt: new Date(Date.now() - (index + 20) * 86400000).toISOString(),
    }),
  );

  const cities = ["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ"];
  const districts = ["Quận Hoàn Kiếm", "Quận 1", "Quận Hải Châu", "Quận Hồng Bàng", "Quận Ninh Kiều"];
  const wards = ["Phường Hàng Bạc", "Phường Bến Nghé", "Phường Hải Châu I", "Phường Máy Tơ", "Phường Cái Khế"];
  const statuses: OrderStatus[] = [
    "Đã hoàn thành",
    "Đang giao hàng",
    "Đang xử lý",
    "Đã tiếp nhận",
    "Đã hủy",
  ];

  const orders: AdminOrder[] = Array.from({ length: 20 }, (_, index) => {
    const customer = customers[index % customers.length];
    const cityIndex = index % cities.length;
    const productA = products[(index * 2) % products.length];
    const productB = products[(index * 2 + 3) % products.length];
    const quantityA = (index % 2) + 1;
    const quantityB = index % 3 === 0 ? 1 : 2;
    const shipping = index % 5 === 0 ? 0 : 30_000;
    const subtotal =
      productA.price * quantityA + productB.price * quantityB;
    const status = statuses[index % statuses.length];
    const createdAt = new Date(
      Date.now() - (index * 18 + (index % 4) * 3) * 3600000,
    ).toISOString();

    return {
      id: `NESTA-DEMO-${String(index + 1).padStart(3, "0")}`,
      createdAt,
      customer: {
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        city: cities[cityIndex],
        district: districts[cityIndex],
        ward: wards[cityIndex],
        address: `${12 + index * 3} Đường Nội Thất`,
        note: index % 4 === 0 ? "Gọi trước khi giao hàng." : "",
      },
      paymentMethod: index % 3 === 0 ? "bank" : "cod",
      items: [
        {
          productId: productA.id,
          name: productA.name,
          image: productA.images[0] ?? "",
          price: productA.price,
          quantity: quantityA,
        },
        {
          productId: productB.id,
          name: productB.name,
          image: productB.images[0] ?? "",
          price: productB.price,
          quantity: quantityB,
        },
      ],
      subtotal,
      shipping,
      total: subtotal + shipping,
      status,
      ...(status === "Đã hủy"
        ? {
            cancellationReason: "Khách thay đổi nhu cầu mua hàng.",
            cancelledAt: new Date(
              new Date(createdAt).getTime() + 4 * 3600000,
            ).toISOString(),
          }
        : {}),
    };
  });

  const articleTitles = [
    "Xu hướng thiết kế nội thất tối giản năm nay",
    "Cách lựa chọn ghế sofa phù hợp không gian",
    "Bí quyết phối màu cho phòng khách hiện đại",
    "Chọn giường ngủ thoải mái và bền đẹp",
    "5 mẹo sắp xếp phòng ngủ nhỏ",
    "Chất liệu gỗ phổ biến trong đồ nội thất",
    "Lên ý tưởng phòng làm việc tại nhà",
    "Cách bảo quản và vệ sinh bàn ghế gỗ",
    "Không gian ăn uống ấm cúng với bàn ăn",
    "Kết hợp ánh sáng để làm nổi bật nội thất",
  ];

  const articles: AdminArticle[] = articleTitles.map((title, index) => ({
    id: `article-demo-${index + 1}`,
    title,
    category: index % 3 === 0 ? "Xu hướng" : index % 3 === 1 ? "Tư vấn" : "Tin tức",
    excerpt: `Gợi ý hữu ích giúp bạn chọn và bố trí nội thất phù hợp cho không gian ${index % 2 === 0 ? "phòng khách" : "phòng ngủ"}.`,
    content: `Bài viết ${title.toLowerCase()} chia sẻ những kinh nghiệm thực tế để bạn xây dựng không gian sống tiện nghi, thẩm mỹ và phù hợp ngân sách.`,
    image: "",
    status: index % 4 === 0 ? "Bản nháp" : "Đã xuất bản",
    createdAt: new Date(Date.now() - (index + 2) * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - (index + 1) * 86400000).toISOString(),
  }));

  writeStorage(ADMIN_STORAGE_KEYS.customers, customers);
  writeStorage(ADMIN_STORAGE_KEYS.orders, orders);
  writeStorage(ADMIN_STORAGE_KEYS.employees, employees);
  writeStorage(ADMIN_STORAGE_KEYS.articles, articles);
  localStorage.setItem(ADMIN_SEED_MARKER_KEY, "true");
}

export function readEmployees(): AdminEmployee[] {
  ensureAdminSeedData();
  const employees = readStorage<unknown>(ADMIN_STORAGE_KEYS.employees, []);
  return Array.isArray(employees) ? (employees as AdminEmployee[]) : [];
}

export function readArticles(): AdminArticle[] {
  ensureAdminSeedData();
  const articles = readStorage<unknown>(ADMIN_STORAGE_KEYS.articles, []);
  return Array.isArray(articles) ? (articles as AdminArticle[]) : [];
}

export function addAdminOrder(
  order: AdminOrder | (Omit<AdminOrder, "status"> & { status: string }),
): boolean {
  ensureAdminSeedData();
  const current = readAllOrders();
  if (!writeStorage(ADMIN_STORAGE_KEYS.orders, [order, ...current])) {
    return false;
  }

  const customers = readCustomers();
  if (!customers.some((customer) =>
    customer.email.trim().toLowerCase() === order.customer.email.trim().toLowerCase(),
  )) {
    writeStorage(ADMIN_STORAGE_KEYS.customers, [
      ...customers,
      {
        id: `customer-${Date.now()}`,
        fullName: order.customer.fullName,
        email: order.customer.email,
        phone: order.customer.phone,
        status: "active",
      },
    ]);
  }

  return true;
}

export function removeAdminOrder(orderId: string): boolean {
  const orders = readStorage<unknown>(ADMIN_STORAGE_KEYS.orders, []);
  if (!Array.isArray(orders)) return false;

  return writeStorage(
    ADMIN_STORAGE_KEYS.orders,
    orders.filter((order) =>
      !order ||
      typeof order !== "object" ||
      (order as Partial<AdminOrder>).id !== orderId,
    ),
  );
}

export function readCustomers(): AdminCustomer[] {
  ensureAdminSeedData();
  const users = readStorage<unknown>(ADMIN_STORAGE_KEYS.customers, []);

  if (!Array.isArray(users)) return [];

  return users.filter((item): item is AdminCustomer => {
    if (!item || typeof item !== "object") return false;

    const user = item as Partial<AdminCustomer>;

    return (
      typeof user.id === "string" &&
      typeof user.fullName === "string" &&
      typeof user.email === "string"
    );
  });
}

export function readAllOrders(): AdminOrder[] {
  ensureAdminSeedData();
  const orders = readStorage<unknown>(ADMIN_STORAGE_KEYS.orders, []);

  if (!Array.isArray(orders)) return [];

  return orders.filter(isAdminOrder).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function isAdminOrder(value: unknown): value is AdminOrder {
  if (!value || typeof value !== "object") return false;

  const order = value as Partial<AdminOrder>;

  return (
    typeof order.id === "string" &&
    typeof order.createdAt === "string" &&
    Array.isArray(order.items) &&
    typeof order.total === "number"
  );
}

/**
 * Cập nhật đơn hàng thuộc riêng khu vực quản trị.
 */
export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  cancellationInfo?: {
    cancellationReason: string;
    cancelledAt: string;
  },
): boolean {
  const orders = readStorage<unknown>(ADMIN_STORAGE_KEYS.orders, []);
  if (!Array.isArray(orders)) return false;

  let updated = false;
  const nextOrders = orders.map((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      (item as Partial<AdminOrder>).id !== orderId
    ) {
      return item;
    }

    updated = true;
    return {
      ...(item as AdminOrder),
      status,
      ...(cancellationInfo
        ? {
            cancellationReason: cancellationInfo.cancellationReason,
            cancelledAt: cancellationInfo.cancelledAt,
          }
        : {}),
    };
  });

  if (!updated || !writeStorage(ADMIN_STORAGE_KEYS.orders, nextOrders)) {
    return false;
  }

  window.dispatchEvent(new Event("adminOrdersUpdated"));
  return true;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getOrderStatusClass(status: string): string {
  switch (status) {
    case "Đã hoàn thành":
      return "bg-green-100 text-green-800";
    case "Đang giao hàng":
      return "bg-blue-100 text-blue-800";
    case "Đang xử lý":
      return "bg-amber-100 text-amber-800";
    case "Đã hủy":
      return "bg-red-100 text-red-800";
    default:
      return "bg-stone-100 text-stone-700";
  }
}
