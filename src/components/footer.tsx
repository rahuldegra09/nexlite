
import Link from "next/link";
import Image from "next/image";
import {ArrowUpRight } from "lucide-react";
import nexlogo from "@/assets/nex logo.png";

export default function Footer() {
  return (
    <footer className="bg-[#091827] pb-5 pt-[65px] text-white">
      <div className="mx-auto grid w-[calc(100%-40px)] max-w-[1160px] grid-cols-[1.5fr_1fr_1fr_1fr] gap-[35px] pb-[50px] max-[850px]:grid-cols-2 max-[650px]:w-[calc(100%-30px)] max-[650px]:gap-x-5 max-[650px]:gap-y-[30px]">
        <div>
          <Link href="/" className="flex items-center gap-[10px] text-white">
            <div className="grid  place-items-center ">
              <Image
              src={nexlogo}
              alt="NEXLITE Wires & Cables"
              priority
              className="h-auto w-24 sm:w-28 md:w-32 lg:w-30 xl:w-42 object-contain"
            />
            </div>
            <span>
              <strong className="block text-[19px] tracking-[1px]">Nexlite</strong>
              <small className="mt-0.5 block text-[9px] tracking-[2px] text-muted">WIRES & CABLES</small>
            </span>
          </Link>

          <p className="my-3 max-w-[250px] text-xs leading-[1.8] text-[#a8b6c5]">
            Electrical cable solutions for residential,
            commercial and industrial applications.
          </p>
        </div>

        <div>
          <h4 className="mb-5 text-[13px] font-bold">Quick Links</h4>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/">Home</Link>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/products">Products</Link>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/about">About Us</Link>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/contact">Contact</Link>
        </div>

        <div>
          <h4 className="mb-5 text-[13px] font-bold">Explore</h4>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/products">Cable Catalogue</Link>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/products?category=house-wires">
            House Wires
          </Link>
          <Link className="my-3 flex items-center gap-1.5 text-xs text-[#a8b6c5] hover:text-orange" href="/products?category=power-cables">
            Power Cables
          </Link>
        </div>

        <div>
          <h4 className="mb-5 text-[13px] font-bold">Get in Touch</h4>
          <p className="my-3 max-w-[250px] text-xs leading-[1.8] text-[#a8b6c5]">Have a product requirement?</p>
          <Link href="/contact" className="my-3 flex items-center gap-1.5 text-xs text-[#ff9b64] hover:text-orange">
            Send an Enquiry <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      <div className="mx-auto flex w-[calc(100%-40px)] max-w-[1160px] justify-between gap-[15px] border-t border-[#243648] pt-5 text-[10px] text-[#8fa0b2] max-[650px]:w-[calc(100%-30px)] max-[650px]:flex-col">
        <span>
          © 2026 Nexlite Wires & Cables. All rights reserved.
        </span>
        <span>Designed for better connections.</span>
      </div>
    </footer>
  );
}
