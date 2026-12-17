import {
  products,
  type Product,
} from "../data/products";

export const PRODUCT_STORAGE_KEY = "nesta-admin-products";
export const PRODUCTS_UPDATED_EVENT = "adminProductsUpdated";
const LEGACY_PRODUCT_STORAGE_KEY = "nesta-products";

let cachedRaw: string | null | undefined;
let cachedProducts: Product[] | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;

  const item = value as Partial<Product>;

  return (
    Number.isInteger(item.id) &&
    Number(item.id) > 0 &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    typeof item.category === "string" &&
    typeof item.subcategory === "string" &&
    Array.isArray(item.images)
  );
}

function normalizeProducts(value: unknown): Product[] | null {
  if (!Array.isArray(value) || !value.every(isProduct)) {
    return null;
  }

  const ids = new Set<number>();

  for (const product of value) {
    if (ids.has(product.id)) return null;
    ids.add(product.id);
  }

  return value as Product[];
}

/**
 * Bổ sung đường dẫn model 3D từ danh sách sản phẩm gốc
 * nếu dữ liệu LocalStorage chưa có model3D.
 */
function mergeStaticModels(savedProducts: Product[]): Product[] {
  const staticProductsMap = new Map(
    products.map((product) => [product.id, product]),
  );

  return savedProducts.map((savedProduct) => {
    const staticProduct = staticProductsMap.get(savedProduct.id);

    return {
      ...savedProduct,
      model3D: savedProduct.model3D ?? staticProduct?.model3D,
    };
  });
}

function invalidateCache(): void {
  cachedRaw = undefined;
  cachedProducts = null;
}

function cloneStoreProducts(): Product[] {
  return JSON.parse(JSON.stringify(products)) as Product[];
}

/** Đọc danh mục riêng của quản trị, khởi tạo bằng bản sao dữ liệu mẫu. */
export function getAdminProducts(): Product[] {
  if (!isBrowser()) return cloneStoreProducts();

  try {
    const raw = window.localStorage.getItem(PRODUCT_STORAGE_KEY);

    if (raw === cachedRaw && cachedProducts !== null) {
      return cachedProducts;
    }

    if (!raw) {
      const legacyRaw = window.localStorage.getItem(LEGACY_PRODUCT_STORAGE_KEY);
      if (legacyRaw) {
        const legacyProducts = normalizeProducts(
          JSON.parse(legacyRaw) as unknown,
        );

        if (legacyProducts) {
          const isolatedRaw = JSON.stringify(legacyProducts);
          window.localStorage.setItem(PRODUCT_STORAGE_KEY, isolatedRaw);
          cachedRaw = isolatedRaw;
          cachedProducts = mergeStaticModels(legacyProducts);
          return cachedProducts;
        }
      }

      cachedRaw = null;
      cachedProducts = cloneStoreProducts();
      return cachedProducts;
    }

    const parsed: unknown = JSON.parse(raw);
    const normalized = normalizeProducts(parsed);

    cachedRaw = raw;

    cachedProducts = normalized
      ? mergeStaticModels(normalized)
      : cloneStoreProducts();

    return cachedProducts;
  } catch (error) {
    console.error("Không thể đọc danh mục sản phẩm quản trị NESTA:", error);
    invalidateCache();
    return cloneStoreProducts();
  }
}

function notifyProductsUpdated(): void {
  if (!isBrowser()) return;

  window.dispatchEvent(new CustomEvent(PRODUCTS_UPDATED_EVENT));
}

export function saveAdminProducts(nextProducts: Product[]): boolean {
  if (!isBrowser()) return false;

  const normalized = normalizeProducts(nextProducts);

  if (!normalized) {
    console.error("Danh sách sản phẩm không hợp lệ hoặc bị trùng ID.");
    return false;
  }

  try {
    const raw = JSON.stringify(normalized);
    window.localStorage.setItem(PRODUCT_STORAGE_KEY, raw);

    cachedRaw = raw;
    cachedProducts = normalized;

    notifyProductsUpdated();
    return true;
  } catch (error) {
    console.error("Không thể lưu danh mục sản phẩm quản trị NESTA:", error);
    return false;
  }
}

export function addAdminProduct(product: Product): boolean {
  if (!isProduct(product)) return false;

  const currentProducts = getAdminProducts();

  if (currentProducts.some((item) => item.id === product.id)) {
    return false;
  }

  return saveAdminProducts([...currentProducts, product]);
}

export function updateAdminProduct(updatedProduct: Product): boolean {
  if (!isProduct(updatedProduct)) return false;

  const currentProducts = getAdminProducts();
  const index = currentProducts.findIndex(
    (item) => item.id === updatedProduct.id,
  );

  if (index === -1) return false;

  const nextProducts = [...currentProducts];
  nextProducts[index] = updatedProduct;

  return saveAdminProducts(nextProducts);
}

export function deleteAdminProduct(productId: number): boolean {
  const currentProducts = getAdminProducts();

  if (!currentProducts.some((item) => item.id === productId)) {
    return false;
  }

  return saveAdminProducts(
    currentProducts.filter((product) => product.id !== productId),
  );
}

export function subscribeToAdminProducts(callback: () => void): () => void {
  if (!isBrowser()) return () => {};

  const handleProductsUpdated = () => callback();

  const handleStorage = (event: StorageEvent) => {
    if (event.key === PRODUCT_STORAGE_KEY || event.key === null) {
      invalidateCache();
      callback();
    }
  };

  window.addEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
    window.removeEventListener("storage", handleStorage);
  };
}

export function resetProducts(): boolean {
  if (!isBrowser()) return false;

  try {
    window.localStorage.removeItem(PRODUCT_STORAGE_KEY);
    invalidateCache();
    notifyProductsUpdated();
    return true;
  } catch (error) {
    console.error("Không thể đặt lại danh mục sản phẩm quản trị NESTA:", error);
    return false;
  }
}
