import { products } from "./products";
import type { ProductReview } from "../utils/reviews";

const sampleCustomers = [
  "Khách hàng mẫu 01",
  "Khách hàng mẫu 02",
  "Khách hàng mẫu 03",
  "Khách hàng mẫu 04",
  "Khách hàng mẫu 05",
];

const sampleRatings = [5, 4, 5, 5, 4];

const sampleDates = [
  "2026-02-12T12:00:00.000Z",
  "2026-04-08T12:00:00.000Z",
  "2026-06-17T12:00:00.000Z",
  "2026-08-23T12:00:00.000Z",
  "2026-10-05T12:00:00.000Z",
];

const sampleComments = [
  (name: string) =>
    `Đánh giá mẫu: ${name} có kiểu dáng hài hòa, dễ phối với nhiều phong cách nội thất.`,
  (name: string) =>
    `Đánh giá mẫu: Màu sắc và đường nét của ${name} tạo điểm nhấn trang nhã cho căn phòng.`,
  (name: string) =>
    `Đánh giá mẫu: ${name} mang phong cách hiện đại, phù hợp với không gian sống gọn gàng.`,
  (name: string) =>
    `Đánh giá mẫu: Thiết kế của ${name} đơn giản, dễ kết hợp cùng các món nội thất khác.`,
  (name: string) =>
    `Đánh giá mẫu: ${name} có vẻ ngoài tinh tế, phù hợp với nhiều cách bài trí.`,
];

export const sampleProductReviews: ProductReview[] = products.flatMap(
  (product) =>
    sampleCustomers.map((customerName, index) => ({
      id: `sample-review-${product.id}-${index + 1}`,
      productId: product.id,
      userId: `sample-reviewer-${product.id}-${index + 1}`,
      customerName,
      rating: sampleRatings[index],
      comment: sampleComments[index](product.name.trim()),
      createdAt: sampleDates[index],
      isSample: true,
    })),
);
