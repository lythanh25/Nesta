import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { MouseEvent } from "react";

import type { Product } from "../../data/products";
import { useFeedback } from "../feedback/useFeedback";
import shoppingCart from "../../assets/shopping-cart.svg";

import {
  isProductFavorite,
  toggleProductFavorite,
} from "../../utils/favorites";

import { addCartItem } from "../../utils/cart";
import { getCustomerSession } from "../../utils/customerAuth";
import {
  getStock,
  isInStock,
  subscribeToStock,
  validateStock,
} from "../../utils/stock";

type ProductCardProps = {
  product: Product;
  compact?: boolean;
};

function ProductCard({ product, compact = false }: ProductCardProps) {
  const { toast } = useFeedback();
  const navigate = useNavigate();

  // =====================================================
  // FAVORITE
  // =====================================================

  const [isFavorite, setIsFavorite] = useState(() =>
    isProductFavorite(product.id),
  );

  useEffect(() => {
    function handleFavoritesUpdated() {
      setIsFavorite(isProductFavorite(product.id));
    }

    window.addEventListener("favoritesUpdated", handleFavoritesUpdated);

    return () => {
      window.removeEventListener("favoritesUpdated", handleFavoritesUpdated);
    };
  }, [product.id]);

  function handleToggleFavorite(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    const session = getCustomerSession();

    if (!session) {
      toast("Vui lòng đăng nhập để sử dụng danh sách yêu thích.", "warning");
      navigate("/login", {
        state: { from: { pathname: `/products/${product.id}` } },
      });
      return;
    }

    const nextFavorite = toggleProductFavorite(product.id);
    setIsFavorite(nextFavorite);
    toast(
      nextFavorite
        ? "Đã thêm vào danh sách yêu thích."
        : "Đã xóa khỏi danh sách yêu thích.",
      "success",
    );
  }

  // =====================================================
  // PRODUCT DATA
  // =====================================================

  const formattedPrice = new Intl.NumberFormat("vi-VN").format(product.price);

  const hasDiscount =
    product.originalPrice !== undefined &&
    product.originalPrice > product.price;

  const formattedOriginalPrice = hasDiscount
    ? new Intl.NumberFormat("vi-VN").format(product.originalPrice!)
    : null;

  const mainImage = product.images[0];
  const hoverImage = product.hoverImage;
  const hasSizes = Boolean(product.sizes?.length);

  // =====================================================
  // STOCK
  // =====================================================

  const [stockAvailable, setStockAvailable] = useState(() =>
    hasSizes
      ? product.sizes!.some((size) => getStock(product.id, size.label) > 0)
      : isInStock(product.id),
  );

  useEffect(() => {
    function refreshStock() {
      const available = product.sizes?.length
        ? product.sizes.some((size) => getStock(product.id, size.label) > 0)
        : isInStock(product.id);

      setStockAvailable(available);
    }

    refreshStock();

    return subscribeToStock(() => {
      refreshStock();
    });
  }, [product.id, product.sizes]);

  // =====================================================
  // ADD TO CART
  // =====================================================

  function addToCart() {
    const session = getCustomerSession();

    if (!session) {
      toast("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.", "warning");
      navigate("/login", {
        state: { from: { pathname: `/products/${product.id}` } },
      });
      return;
    }

    // Sản phẩm có size: yêu cầu người dùng chọn size ở trang chi tiết.
    if (hasSizes) {
      if (!stockAvailable) {
        toast("Sản phẩm hiện đã hết hàng.", "warning");
        return;
      }

      navigate(`/products/${product.id}`);
      return;
    }

    // Sản phẩm không có size: kiểm tra tồn kho trước khi thêm.
    const validation = validateStock(product.id, 1);

    if (!validation.valid) {
      toast(validation.message ?? "Sản phẩm hiện không đủ hàng.", "warning");
      return;
    }

    const success = addCartItem(product.id, undefined, 1);

    if (!success) {
      toast("Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại.", "error");
      return;
    }

    toast("Đã thêm sản phẩm vào giỏ hàng!", "success");
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <article
      className={`
        group
        flex
        min-w-0
        flex-col
        overflow-hidden
        rounded-md
        border border-[#e5ddd5]
        bg-white
        transition-shadow duration-200
        hover:shadow-md
        ${compact ? "h-full" : ""}
      `}
    >
      {/* IMAGE */}

      <div
        className={`relative ${
          compact ? "aspect-[3/2]" : "aspect-[4/3]"
        } shrink-0 overflow-hidden bg-[#f2eee9]`}
      >
        <Link
          to={`/products/${product.id}`}
          className="relative block h-full w-full overflow-hidden"
        >
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            className={`
              absolute inset-0 block h-full w-full object-cover
              transition-all duration-300
              ${
                hoverImage
                  ? "group-hover:scale-[1.03] group-hover:opacity-0"
                  : "group-hover:scale-[1.03]"
              }
            `}
          />

          {hoverImage && (
            <img
              src={hoverImage}
              alt={`${product.name} - ảnh góc khác`}
              loading="lazy"
              className="
                absolute inset-0 block h-full w-full
                scale-[1.02] object-cover opacity-0
                transition-all duration-300
                group-hover:scale-100 group-hover:opacity-100
              "
            />
          )}
        </Link>

        {/* FAVORITE */}

        <button
          type="button"
          aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          aria-pressed={isFavorite}
          onClick={handleToggleFavorite}
          className="
            absolute right-3 top-3 z-10
            flex h-8 w-8 cursor-pointer
            items-center justify-center
            rounded-full bg-white/85
            text-lg leading-none text-[#5e554e]
            transition-colors hover:text-red-500
          "
        >
          {isFavorite ? "♥" : "♡"}
        </button>

        {/* DISCOUNT */}

        {hasDiscount && (
          <span
            className="
              absolute left-2 top-2
              rounded-sm bg-[#5a493d]
              px-2 py-1 text-[10px]
              font-medium text-white
            "
          >
            Giảm giá
          </span>
        )}

        {/* OUT OF STOCK */}

        {!stockAvailable && (
          <span
            className="
              absolute bottom-2 left-2
              rounded-sm bg-black/70
              px-2 py-1 text-[10px]
              font-medium text-white
            "
          >
            Hết hàng
          </span>
        )}
      </div>

      {/* PRODUCT INFORMATION */}

      <div
        className={
          compact
            ? "flex min-h-[80px] flex-1 flex-col gap-1.5 px-3 py-2 sm:min-h-[84px] sm:py-2.5"
            : "flex min-h-[100px] flex-1 flex-col gap-2 px-3 py-2.5 sm:px-4 sm:py-3"
        }
      >
        {/* PRODUCT NAME */}

        <Link to={`/products/${product.id}`} className="min-w-0">
          <h3
            className={`
              line-clamp-2 min-h-8
              text-xs font-medium leading-4
              text-[#2d261f]
              sm:text-sm sm:leading-5
            `}
          >
            {product.name}
          </h3>
        </Link>

        {/* PRICE + CART */}

        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-col justify-center">
            <p
              className="
                truncate text-[11px] font-semibold leading-4
                text-[#5e554e] sm:text-xs
              "
            >
              {formattedPrice} VNĐ
            </p>

            {formattedOriginalPrice && (
              <p
                className="
                  truncate text-[10px] leading-4
                  text-[#99918a] line-through
                "
              >
                {formattedOriginalPrice} VNĐ
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={addToCart}
            disabled={!stockAvailable}
            aria-label={
              !stockAvailable
                ? `${product.name} đã hết hàng`
                : hasSizes
                  ? `Chọn kích thước ${product.name}`
                  : `Thêm ${product.name} vào giỏ hàng`
            }
            className="
              flex h-8 shrink-0 cursor-pointer
              items-center justify-center gap-1
              rounded-sm bg-[#5a493d]
              px-2.5 text-[10px] font-medium leading-none
              text-white transition-colors
              hover:bg-[#3b2f25]
              disabled:cursor-not-allowed disabled:opacity-50
              sm:px-3 sm:text-[11px]
            "
          >
            <span>{hasSizes ? "Chọn size" : "Giỏ hàng"}</span>

            <img
              src={shoppingCart}
              alt=""
              className="h-3.5 w-3.5 brightness-0 invert"
            />
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
