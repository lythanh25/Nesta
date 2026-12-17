import { products, type Product } from "../data/products";

export type StorefrontStockValidation = {
  valid: boolean;
  productId?: number;
  size?: string;
  requested?: number;
  available?: number;
  message?: string;
};

export type StorefrontStockItem = {
  productId: number;
  quantity: number;
  size?: string;
};

function findProduct(productId: number): Product | undefined {
  return products.find((product) => product.id === productId);
}

export function getStock(productId: number, size?: string): number {
  const product = findProduct(productId);

  if (!product || product.inStock === false) return 0;

  if (product.sizes?.length) {
    if (size) {
      return product.sizes.find((item) => item.label === size)?.stock ?? 0;
    }

    return product.sizes.reduce((total, item) => total + (item.stock ?? 0), 0);
  }

  return product.stock ?? 10;
}

export function isInStock(productId: number): boolean {
  return getStock(productId) > 0;
}

export function getAllStorefrontStock(): Record<string, number> {
  const stock: Record<string, number> = {};

  for (const product of products) {
    if (product.sizes?.length) {
      for (const size of product.sizes) {
        stock[`${product.id}::${size.label}`] = getStock(
          product.id,
          size.label,
        );
      }
    } else {
      stock[String(product.id)] = getStock(product.id);
    }
  }

  return stock;
}

export function validateStock(
  productId: number,
  quantity: number,
  size?: string,
): StorefrontStockValidation {
  const product = findProduct(productId);

  if (!product) {
    return {
      valid: false,
      productId,
      size,
      message: "Sản phẩm không tồn tại.",
    };
  }

  if (product.discontinued) {
    return {
      valid: false,
      productId,
      size,
      message: "Sản phẩm hiện đã ngừng kinh doanh.",
    };
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return {
      valid: false,
      productId,
      size,
      requested: quantity,
      message: "Số lượng sản phẩm phải là số nguyên lớn hơn 0.",
    };
  }

  if (product.sizes?.length && !size) {
    return {
      valid: false,
      productId,
      requested: quantity,
      message: "Vui lòng chọn kích thước sản phẩm.",
    };
  }

  if (
    (size && !product.sizes?.some((item) => item.label === size)) ||
    (!product.sizes?.length && size)
  ) {
    return {
      valid: false,
      productId,
      size,
      requested: quantity,
      message: "Kích thước sản phẩm không hợp lệ.",
    };
  }

  const available = getStock(productId, size);

  if (available <= 0) {
    return {
      valid: false,
      productId,
      size,
      requested: quantity,
      available,
      message: "Sản phẩm hoặc kích thước này hiện đã hết hàng.",
    };
  }

  if (quantity > available) {
    return {
      valid: false,
      productId,
      size,
      requested: quantity,
      available,
      message: `Chỉ còn ${available} sản phẩm trong kho.`,
    };
  }

  return { valid: true, productId, size, requested: quantity, available };
}

export function validateStockItems(
  items: StorefrontStockItem[],
): StorefrontStockValidation {
  if (items.length === 0) {
    return { valid: false, message: "Giỏ hàng hiện không có sản phẩm." };
  }

  const quantities = new Map<string, StorefrontStockItem>();

  for (const item of items) {
    const key = `${item.productId}::${item.size ?? ""}`;
    const existing = quantities.get(key);

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      quantities.set(key, { ...item });
    }
  }

  for (const item of quantities.values()) {
    const result = validateStock(item.productId, item.quantity, item.size);
    if (!result.valid) return result;
  }

  return { valid: true };
}
