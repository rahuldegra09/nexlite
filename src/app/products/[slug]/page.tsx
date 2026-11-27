
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";

import Header from "@/components/header";
import Footer from "@/components/footer";
import ProductCard from "@/components/product-card";
import { products } from "@/data/products";
export const instant = false;
type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} | nexlite Wires & Cables`,
    description: product.shortDescription,
  };
}

export default async function ProductDetailsPage({
  params,
}: Props) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = products
    .filter(
      (item) =>
        item.categorySlug === product.categorySlug &&
        item.id !== product.id
    )
    .slice(0, 3);

  return (
    <>
      <Header />

      <main>
        <section className="py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <Link href="/products" className="mb-[35px] inline-flex items-center gap-2 text-xs text-muted hover:text-orange">
              <ArrowLeft size={17} /> Back to Products
            </Link>

            <div className="grid grid-cols-2 items-start gap-[55px] max-[850px]:grid-cols-1 max-[850px]:gap-[35px]">
              <div className="bg-surface p-[25px]">
                <div className="relative grid h-[440px] place-items-center overflow-hidden rounded bg-[radial-gradient(circle_at_50%_45%,#fff_0%,#dfe7ee_75%)] max-[650px]:h-[300px]">
                  <div className="grid size-[210px] place-items-center rounded-full border-[25px] border-[#da753b] text-[#bd5b2b] shadow-[8px_10px_0_#9b4928]">
                    <span className="text-xs font-extrabold">{product.sku}</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">{product.category}</span>
                <h1 className="mb-[15px] mt-[5px] text-[38px] font-bold leading-[1.15] text-navy max-[650px]:text-[31px]">{product.name}</h1>
                <p className="my-[14px] text-sm leading-[1.8] text-muted">
                  {product.description}
                </p>

                <div className="my-[25px] flex justify-between border-y border-border py-[17px] text-xs">
                  <span className="text-muted">Product Code</span>
                  <strong>{product.sku}</strong>
                </div>

                <h3 className="my-[1em] text-[17px] font-bold text-navy">Key Specifications</h3>

                <div className="mb-[25px] border-t border-border">
                  {product.specifications.map((spec) => (
                    <div
                      className="flex justify-between gap-5 border-b border-border py-[14px] text-xs [&>span]:text-muted [&>strong]:text-right [&>strong]:text-navy"
                      key={spec.name}
                    >
                      <span>{spec.name}</span>
                      <strong>{spec.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="mb-[22px] flex items-center gap-[10px] bg-[#f0f7f1] p-[14px] text-xs text-[#54745c]">
                  <CheckCircle2 size={19} />
                  <span>
                    Contact our team for product details and enquiries.
                  </span>
                </div>

                <Link
                  href={`/contact?product=${product.slug}`}
                  className="inline-flex min-h-[47px] items-center justify-center gap-[9px] rounded-[5px] border border-transparent bg-orange px-[22px] text-[13px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#dc6220]"
                >
                  Enquire About This Product <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="bg-surface py-[90px] max-[650px]:py-[65px]">
            <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
              <div className="mb-[35px] flex items-end justify-between gap-5 max-[650px]:flex-col max-[650px]:items-start">
                <div>
                  <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">YOU MAY ALSO LIKE</span>
                  <h2 className="mb-3 text-[clamp(29px,4vw,38px)] font-bold leading-[normal] tracking-[-1px] text-navy">Related Products</h2>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-[22px] max-[850px]:grid-cols-2 max-[650px]:grid-cols-1">
                {relatedProducts.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
