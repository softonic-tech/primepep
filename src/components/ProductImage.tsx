import { Vial, esAccesorio } from "./Vial";
import { productImageUrl, type ProductImageSize } from "@/lib/product-images";

export type { ProductImageSize };

type ProductImageProps = {
  src: string;
  cantidad?: number | string;
  alt: string;
  /** Product slug — enables WebP from /product-images/opt/ */
  slug?: string;
  size?: ProductImageSize;
  /** LCP / above-the-fold — eager load + high fetch priority */
  priority?: boolean;
  /** When not priority: low defers wing/decorative hero assets */
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
  width?: number;
  height?: number;
  onLoad?: () => void;
  onError?: () => void;
  draggable?: boolean;
};

export default function ProductImage({
  src,
  alt,
  slug: slugProp,
  cantidad,
  priority = false,
  className,
  width,
  height,
  onLoad,
  onError,
  draggable,
}: ProductImageProps) {
  if (slugProp && !esAccesorio(slugProp))
    return (
      <Vial
        id={slugProp}
        nombre={alt}
        cantidad={cantidad}
        className={className}
      />
    );
  return (
    <img
      src={slugProp ? productImageUrl(slugProp) : src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      width={width}
      height={height}
      draggable={draggable}
      onLoad={onLoad}
      onError={(e) => {
        e.currentTarget.onerror = null;
        if (!e.currentTarget.src.endsWith("/assets/marca.svg"))
          e.currentTarget.src = "/assets/marca.svg";
        onError?.();
      }}
    />
  );
}
