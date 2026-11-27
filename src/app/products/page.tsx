
import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import CatalogueClient from "@/components/catalogue-client";
import { categories } from "@/data/products";

export const metadata: Metadata = {
  title: "Our Products",
  description:
    "Explore our range of electrical wires and cables, including power, control, flexible and industrial cables.",
};

export const instant = false;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  const requestedCategory = Array.isArray(category) ? category[0] : category;
  const initialCategory = categories.find(
    (item) => item.slug === requestedCategory,
  )?.slug ?? "all";

  return (
    <>
      <Header />

      <main>
        <section className="bg-navy px-0 py-20 text-white max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">OUR PRODUCTS</span>
            <h1 className="mb-[15px] text-[clamp(35px,5vw,52px)] font-bold leading-[normal] tracking-[-1.5px]">Explore Our Cable Range</h1>
            <p className="my-[14px] max-w-[600px] text-sm leading-[1.8] text-[#bdc8d5]">
              Discover reliable cable solutions for residential,
              commercial and industrial applications.
            </p>
          </div>
        </section>

        <section className="py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <CatalogueClient
              key={initialCategory}
              initialCategory={initialCategory}
            />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
