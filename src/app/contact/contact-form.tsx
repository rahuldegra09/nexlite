
"use client";

import { useSearchParams } from "next/navigation";

export default function ContactForm() {
  const searchParams = useSearchParams();

  const product = searchParams.get("product") ?? "";

  return (
    <form className="grid gap-[18px] rounded-md border border-border bg-surface p-[30px] max-[650px]:p-5" action="#">
      <label className="grid gap-2 text-xs font-bold text-navy">
        Your Name
        <input className="w-full resize-y rounded border border-border bg-white p-[13px] text-[13px] text-text outline-none focus:border-orange" 
          name="name"
          type="text"
          placeholder="Enter your name"
          required
        />
      </label>

      <label className="grid gap-2 text-xs font-bold text-navy">
        Email Address
        <input className="w-full resize-y rounded border border-border bg-white p-[13px] text-[13px] text-text outline-none focus:border-orange"
          name="email"
          type="email"
          placeholder="Enter your email"
          required
        />
      </label>

      <label className="grid gap-2 text-xs font-bold text-navy">
        Phone Number
        <input className="w-full resize-y rounded border border-border bg-white p-[13px] text-[13px] text-text outline-none focus:border-orange"
          name="phone"
          type="tel"
          placeholder="Enter your phone number"
        />
      </label>

      <label className="grid gap-2 text-xs font-bold text-navy">
        Product of Interest
        <input className="w-full resize-y rounded border border-border bg-white p-[13px] text-[13px] text-text outline-none focus:border-orange"
          name="product"
          type="text"
          defaultValue={product}
          placeholder="Which cable are you interested in?"
        />
      </label>

      <label className="grid gap-2 text-xs font-bold text-navy">
        Your Requirements
        <textarea className="w-full resize-y rounded border border-border bg-white p-[13px] text-[13px] text-text outline-none focus:border-orange"
          name="message"
          rows={5}
          placeholder="Tell us about your requirements..."
          required
        />
      </label>

      <button
        type="button"
        className="inline-flex min-h-[47px] items-center justify-center gap-[9px] rounded-[5px] border border-transparent bg-orange px-[22px] text-[13px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#dc6220]"
      >
        Enquiry submission coming in Phase 2
      </button>

      <p className="m-0 text-[11px] leading-[1.6] text-muted">
        This is currently a design-only form. We will connect
        it to the database and enquiry management system later.
      </p>
    </form>
  );
}
