
import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn more about our cable solutions and company.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <section className="bg-navy py-20 text-white max-[650px]:py-[65px]">
          <div className="mx-auto w-[calc(100%-40px)] max-w-[1160px] max-[650px]:w-[calc(100%-30px)]">
            <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">ABOUT US</span>
            <h1 className="mb-[15px] text-[clamp(35px,5vw,52px)] font-bold leading-[normal] tracking-[-1.5px] max-[650px]:text-[38px]">Connecting Possibilities</h1>
            <p className="my-[14px] max-w-[600px] text-sm leading-[1.8] text-[#bdc8d5]">
              We aim to provide dependable electrical cable
              solutions for a wide range of applications.
            </p>
          </div>
        </section>

        <section className="py-[90px] max-[650px]:py-[65px]">
          <div className="mx-auto max-w-[760px] w-[calc(100%-40px)] max-[650px]:w-[calc(100%-30px)]">
            <span className="mb-[13px] inline-block text-[11px] font-extrabold tracking-[2px] text-orange">OUR APPROACH</span>
            <h2 className="mb-5 text-[clamp(29px,4vw,38px)] font-bold leading-[normal] tracking-[-1px] text-navy">Quality. Reliability. Performance.</h2>
            <p className="m-0 text-sm leading-[1.8] text-muted">
              Our product catalogue brings together a range of
              electrical cables and wires for different requirements.
              Explore our products and contact our team to discuss
              your application.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
