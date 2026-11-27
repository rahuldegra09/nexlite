
import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import Link from "next/link";
import ContactForm from "@/app/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact our team for cable product enquiries.",
};

export default function ContactPage() {
  return (
    <>
      <Header />

      <main>
        <section className="bg-navy py-20 text-white max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">CONTACT US</span>
            <h1 className="mb-[15px] text-[clamp(35px,5vw,52px)] font-bold leading-[normal] tracking-[-1.5px] max-[650px]:text-[38px]">Let&apos;s Talk About Your Requirements</h1>
            <p className="my-[14px] max-w-[600px] text-sm leading-[1.8] text-[#bdc8d5]">
              Contact our team to discuss products and cable requirements.
            </p>
          </div>
        </section>

        <section className="py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto grid w-[calc(100%-40px)] max-w-[1160px] grid-cols-[0.8fr_1.2fr] gap-[70px] max-[850px]:grid-cols-1 max-[850px]:gap-[35px] max-[650px]:w-[calc(100%-30px)]">
            <div>
              <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">GET IN TOUCH</span>
              <h2 className="mb-3 text-[clamp(29px,4vw,38px)] font-bold leading-[normal] tracking-[-1px] text-navy">How can we help?</h2>
              <p className="m-0 text-sm leading-[1.8] text-muted">
                Tell us what you&apos;re looking for and our team can
                help you find the right product.
              </p>

              <Link href="/products" className="inline-flex items-center gap-[7px] text-[13px] font-extrabold text-navy hover:text-orange">
                Browse Products
              </Link>
            </div>

            <Suspense
              fallback={
                <div className="grid gap-[18px] rounded-md border border-border bg-surface p-[30px] max-[650px]:p-5">
                  Loading enquiry form...
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
