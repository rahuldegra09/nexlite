
import Link from "next/link";
import { ArrowUpRight, Cable } from "lucide-react";
import type { Product } from "@/data/products";

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  return (
    <article className="overflow-hidden rounded-[6px] border border-border bg-white transition duration-200 hover:-translate-y-[5px] hover:shadow-[0_12px_30px_rgba(20,40,60,0.08)]">
      <Link
        href={`/products/${product.slug}`}
        className="relative block bg-[#edf1f5] p-5"
        aria-label={`View ${product.name}`}
      >
        <div className="relative grid h-[210px] place-items-center overflow-hidden rounded bg-[radial-gradient(circle_at_50%_45%,#fff_0%,#dfe7ee_75%)]">
          <div className="grid size-[125px] place-items-center rounded-full border-[16px] border-[#da753b] text-[#bd5b2b] shadow-[8px_10px_0_#9b4928]">
            <Cable className="size-[65px]" size={65} strokeWidth={1.2} />
          </div>
          <span className="absolute bottom-3 left-3 text-[9px] font-extrabold tracking-[1px] text-muted">{product.sku}</span>
        </div>
        <span className="absolute bottom-[14px] right-[14px] grid size-[35px] place-items-center rounded-full bg-white text-navy">
          <ArrowUpRight size={20} />
        </span>
      </Link>

      <div className="p-[21px]">
        <span className="mb-[9px] inline-block text-[9px] font-extrabold tracking-[2px] text-orange">{product.category}</span>

        <Link href={`/products/${product.slug}`}>
          <h3 className="mb-[10px] text-[17px] font-bold text-navy">{product.name}</h3>
        </Link>

        <p className="mb-[18px] mt-3 min-h-[41px] text-xs leading-[1.7] text-muted">{product.shortDescription}</p>

        <Link
          href={`/products/${product.slug}`}
          className="inline-flex items-center gap-[7px] text-[13px] font-extrabold text-navy hover:text-orange"
        >
          View Product <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}
