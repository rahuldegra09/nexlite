
"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/product-card";
import { categories, products } from "@/data/products";

export default function CatalogueClient({
  initialCategory = "all",
}: {
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
  useState(initialCategory);

  function selectCategory(category: string) {
    setSelectedCategory(category);
    const url = new URL(window.location.href);

    if (category === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", category);
    }

    window.history.replaceState(null, "", url);
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" ||
        product.categorySlug === selectedCategory;

      const searchText =
        `${product.name} ${product.sku} ${product.category} ${product.description}`
          .toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase().trim()
      );

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  function clearFilters() {
    setSearch("");
    selectCategory("all");
  }

  return (
    <>
      <section className="border-b border-border pb-[30px]">
        <div className="flex max-w-[600px] items-center gap-3 rounded-[5px] border border-border px-4 py-[14px]">
          <Search className="text-muted" size={20} />
          <input
            type="search"
            className="w-full border-0 text-[13px] text-text outline-none"
            placeholder="Search cables, products or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="border-0 bg-transparent text-muted" onClick={() => setSearch("")} aria-label="Clear search">
              <X size={17} />
            </button>
          )}
        </div>

        <div className="my-[26px] mb-[13px] flex items-center gap-2 text-xs font-extrabold text-navy">
          <SlidersHorizontal size={18} />
          <span>Filter by category</span>
        </div>

        <div className="flex flex-wrap gap-[9px]">
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            className={`rounded border px-[14px] py-[10px] text-[11px] ${selectedCategory === "all" ? "border-navy bg-navy text-white" : "border-border bg-white text-muted hover:border-navy hover:bg-navy hover:text-white"}`}
            onClick={() => selectCategory("all")}
          >
            All Products
          </button>

          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              aria-pressed={selectedCategory === category.slug}
              className={`rounded border px-[14px] py-[10px] text-[11px] ${selectedCategory === category.slug ? "border-navy bg-navy text-white" : "border-border bg-white text-muted hover:border-navy hover:bg-navy hover:text-white"}`}
              onClick={() => selectCategory(category.slug)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      <div className="my-7 flex items-center justify-between" aria-live="polite">
        <p className="my-3 text-xs text-muted">
          Showing <strong>{filteredProducts.length}</strong> products
        </p>

        {(search || selectedCategory !== "all") && (
          <button className="flex items-center gap-[5px] border-0 bg-transparent text-xs text-orange" onClick={clearFilters}>
            Clear filters <X size={15} />
          </button>
        )}
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-3 gap-[22px] max-[850px]:grid-cols-2 max-[650px]:grid-cols-1">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-surface px-5 py-20 text-center">
          <Search className="text-muted" size={34} />
          <h3 className="my-[1em] font-bold text-navy">No products found</h3>
          <p className="my-[13px] text-[13px] text-muted">Try another search term or select a different category.</p>
          <button
            className="inline-flex min-h-[47px] items-center justify-center gap-[9px] rounded-[5px] border border-transparent bg-orange px-[22px] text-[13px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#dc6220]"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      )}
    </>
  );
}
