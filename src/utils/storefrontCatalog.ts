import {
  HIDE_PRODUCTS_WITHOUT_HOVER_IMAGE,
  products,
  type Product,
} from "../data/products";

export function getStorefrontCatalog(): Product[] {
  return products;
}

export function getStorefrontProducts(): Product[] {
  return products.filter(isProductVisibleOnStorefront);
}

export function isProductVisibleOnStorefront(product: Product): boolean {
  return (
    !HIDE_PRODUCTS_WITHOUT_HOVER_IMAGE ||
    Boolean(product.hoverImage?.trim())
  );
}
