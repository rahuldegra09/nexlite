import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Factory,
  Headphones,
} from "lucide-react";
import Image from "next/image";
import Header from "@/components/header";
import ProductCard from "@/components/product-card";
import Footer from "@/components/footer";
import { categories, products } from "@/data/products";
import nexlogo from "@/assets/nex logo.png";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Quality Focused",
    text: "Product solutions designed around quality and reliability.",
  },
  {
    icon: Factory,
    title: "Industrial Solutions",
    text: "Cable options for a range of electrical applications.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    text: "Get assistance in selecting the right cable solution.",
  },
];

export default function Home() {
  const featuredProducts = products.filter((product) => product.featured);

  return (
    <>
      <Header />

      <main>
        <section className="overflow-hidden bg-navy-dark text-white">
          <div className="mx-auto grid min-h-[550px] w-[calc(100%-40px)] max-w-[1160px] grid-cols-[1fr_0.85fr] items-center gap-[45px] py-[55px] max-[850px]:grid-cols-1 max-[650px]:w-[calc(100%-30px)] max-[650px]:gap-[30px] max-[650px]:pb-[45px] max-[650px]:pt-[65px]">
            <div>
              <span className="flex items-center gap-[10px] text-[11px] font-extrabold tracking-[2px] text-[#ffb080]">
                <span className="size-2 rounded-full bg-orange" />
                POWERING CONNECTIONS
              </span>

              <h1 className="my-[23px] text-[clamp(42px,5.5vw,66px)] font-bold leading-[1.08] tracking-[-2px] max-[650px]:text-[44px]">
                Reliable Connections.
                <span className="block text-orange"> Stronger Futures.</span>
              </h1>

              <p className="my-4 max-w-[490px] text-base leading-[1.8] text-[#b6c3d1]">
                Discover electrical cable solutions designed for residential,
                commercial and industrial applications.
              </p>

              <div className="mt-[30px] flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex min-h-[47px] items-center justify-center gap-[9px] rounded-[5px] border border-transparent bg-orange px-[22px] text-[13px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#dc6220]"
                >
                  Explore Products <ArrowRight size={18} />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[47px] items-center justify-center gap-[9px] rounded-[5px] border border-[rgba(255,255,255,0.45)] px-[22px] text-[13px] font-bold text-white transition duration-200 hover:bg-white hover:text-navy"
                >
                  Contact Us
                </Link>
              </div>

              <div className="mt-9 flex items-center gap-[10px] text-xs text-[#b6c3d1]">
                <ShieldCheck className="text-orange" size={17} />
                Explore our product range and technical specifications
              </div>
            </div>

            <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-lg border border-[#29425d] bg-[radial-gradient(circle_at_50%_50%,#284867_0%,#10253d_70%)] max-[850px]:min-h-[310px] max-[650px]:min-h-[270px]">
              <div className="absolute left-[23px] right-[23px] top-[22px] flex justify-between text-[9px] tracking-[1.5px] text-[#aebfd0]">
                <span>ENGINEERED FOR CONNECTION</span>
                <span>01 / 04</span>
              </div>
              <div className="relative size-[260px] rotate-[-20deg] rounded-full border-[24px] border-[#df7438] shadow-[12px_15px_0_#a94420,inset_5px_5px_15px_#743c23] max-[650px]:size-[190px] max-[650px]:border-[17px]">
                <div className="absolute inset-5 rounded-full border-[12px] border-[#f8a05f]" />
                <div className="absolute inset-[43px] rounded-full border-[12px] border-[#c95c2b] max-[650px]:inset-[33px]" />
                <div className="absolute inset-[66px] rounded-full border-[12px] border-[#f7c38e] max-[650px]:inset-[53px]" />
                <div className="absolute inset-[92px] rounded-full bg-[#152a3d] max-[650px]:inset-[75px]" />
              </div>
              <div className="absolute bottom-[22px] left-[23px] right-[23px] flex justify-between text-[9px] tracking-[1.5px] text-[#aebfd0]">
                <span>QUALITY</span>
                <span>PERFORMANCE</span>
                <span>RELIABILITY</span>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-white">
          <div className="mx-auto grid w-[calc(100%-40px)] max-w-[1160px] grid-cols-4 max-[650px]:w-[calc(100%-30px)] max-[650px]:grid-cols-2 [&>div]:border-r [&>div]:border-border [&>div]:px-3 [&>div]:py-7 [&>div]:text-center [&>div:last-child]:border-r-0 [&>div>strong]:block [&>div>strong]:text-[19px] [&>div>strong]:text-navy [&>div>span]:mt-1.5 [&>div>span]:block [&>div>span]:text-xs [&>div>span]:text-muted max-[650px]:[&>div:nth-child(2)]:border-r-0 max-[650px]:[&>div:nth-child(-n+2)]:border-b max-[650px]:[&>div:nth-child(-n+2)]:border-border">
            <div>
              <strong>Multiple</strong>
              <span>Product Categories</span>
            </div>
            <div>
              <strong>Technical</strong>
              <span>Product Specifications</span>
            </div>
            <div>
              <strong>Flexible</strong>
              <span>Product Solutions</span>
            </div>
            <div>
              <strong>Direct</strong>
              <span>Customer Enquiries</span>
            </div>
          </div>
        </section>

        <section className="py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <div className="mb-[35px] flex items-end justify-between gap-5 max-[650px]:flex-col max-[650px]:items-start">
              <div>
                <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">
                  EXPLORE OUR RANGE
                </span>
                <h2 className="mb-3 text-[clamp(29px,4vw,38px)] font-bold leading-[normal] tracking-[-1px] text-navy">
                  Our Product Categories
                </h2>
                <p className="m-0 text-sm leading-[1.8] text-muted">
                  Find the cable solutions that match your application.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-[7px] text-[13px] font-extrabold text-navy hover:text-orange"
              >
                View All Products <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-[15px] max-[650px]:grid-cols-1">
              {categories.map((category, index) => (
                <Link
                  key={category.slug}
                  href={`/products?category=${category.slug}`}
                  className="relative flex min-h-[165px] flex-col items-start justify-between rounded-md border border-border bg-surface p-[25px] transition duration-200 hover:-translate-y-1 hover:border-orange hover:bg-white"
                >
                  <span className="absolute right-5 top-[18px] text-xs text-[#c4cdd6]">
                    0{index + 1}
                  </span>
                  <div className="grid  place-items-center ">
                    <Image
                      src={nexlogo}
                      alt="NEXLITE Wires & Cables"
                      priority
                      className="h-auto w-24 sm:w-28 md:w-32 lg:w-30 xl:w-32 object-contain"
                    />
                  </div>
                  <h3 className="mt-[14px] text-[17px] font-bold text-navy">
                    {category.name}
                  </h3>
                  <span className="absolute bottom-[22px] right-5 text-orange">
                    <ArrowUpRight size={19} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-surface py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <div className="mb-[35px] flex items-end justify-between gap-5 max-[650px]:flex-col max-[650px]:items-start">
              <div>
                <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">
                  FEATURED COLLECTION
                </span>
                <h2 className="mb-3 text-[clamp(29px,4vw,38px)] font-bold leading-[normal] tracking-[-1px] text-navy">
                  Explore Our Products
                </h2>
                <p className="m-0 text-sm leading-[1.8] text-muted">
                  Browse selected products from our cable range.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-[7px] text-[13px] font-extrabold text-navy hover:text-orange"
              >
                Full Catalogue <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-[22px] max-[850px]:grid-cols-2 max-[650px]:grid-cols-1">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <div className="mb-[35px] flex items-end justify-between gap-5 max-[650px]:flex-col max-[650px]:items-start">
              <div>
                <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">
                  WHY CHOOSE US
                </span>
                <h2 className="mb-3 text-[clamp(29px,4vw,38px)] font-bold leading-[normal] tracking-[-1px] text-navy">
                  Built Around Your Needs
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 max-[850px]:grid-cols-2 max-[650px]:grid-cols-2">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div
                    className="rounded-[5px] border border-border bg-surface p-[25px]"
                    key={benefit.title}
                  >
                    <Icon className="text-orange" size={28} />
                    <h3 className="mb-[9px] mt-5 text-[15px] font-bold text-navy">
                      {benefit.title}
                    </h3>
                    <p className="my-3 text-xs leading-[1.7] text-muted">
                      {benefit.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-navy py-[65px] text-white">
          <div className="mx-auto flex w-[calc(100%-40px)] max-w-[1160px] items-center justify-between gap-[30px] max-[650px]:w-[calc(100%-30px)] max-[650px]:flex-col max-[650px]:items-start">
            <div>
              <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">
                LET&apos;S CONNECT
              </span>
              <h2 className="mb-[10px] text-[32px] font-bold leading-[normal] max-[650px]:text-[27px]">
                Looking for the right cable solution?
              </h2>
              <p className="my-[13px] text-[13px] text-[#bdc8d5]">
                Tell us about your requirements. Our team can help.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex min-h-[47px] items-center justify-center gap-[9px] rounded-[5px] bg-white px-[22px] text-[13px] font-bold text-navy transition duration-200"
            >
              Send an Enquiry <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
