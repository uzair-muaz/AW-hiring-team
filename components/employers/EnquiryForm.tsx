"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api/fetcher";
import { cn } from "@/lib/cn";
import { ENQUIRY_INDUSTRIES, ENQUIRY_TIMELINES, enquirySchema, type EnquiryValues } from "@/lib/forms/enquiry";

const control = (error?: string) =>
  cn(
    "mt-2 block min-h-[52px] w-full border bg-white px-4 text-[16px] text-midnight transition-colors duration-200 placeholder:text-midnight/55 focus:outline-2 focus:outline-offset-0 sm:text-[15px]",
    error ? "border-dash-danger focus:outline-dash-danger" : "border-midnight/45 hover:border-midnight focus:border-midnight focus:outline-midnight",
  );

function Field({
  label,
  optional,
  error,
  className,
  children,
}: {
  label: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid": true | undefined; "aria-describedby": string | undefined; className: string }) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[14px] font-semibold">
        {label}
        {optional ? <span className="font-normal text-midnight/70"> (optional)</span> : null}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined, className: control(error) })}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13.5px] font-medium text-dash-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const empty: EnquiryValues = { companyName: "", contactName: "", email: "", phone: "", country: "", industry: "", roles: "", headcount: "", timeline: "", message: "" };

/** The employer's request. It is saved for the recruitment team and appears in their portal. */
export function EnquiryForm() {
  const [sent, setSent] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const form = useForm<EnquiryValues>({ resolver: zodResolver(enquirySchema), defaultValues: empty, mode: "onTouched" });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  if (sent) {
    return (
      <div className="border-t-2 border-champagne-ink bg-white px-6 py-10 sm:px-10 sm:py-14">
        <h3 ref={doneRef} tabIndex={-1} className="t-display-md outline-none">
          Thank you. We have your enquiry.
        </h3>
        <p className="mt-5 max-w-[48ch] text-midnight/75">Our recruitment team can see it now and will answer at the email address you gave.</p>
        <button
          type="button"
          onClick={() => {
            form.reset(empty);
            setSent(false);
          }}
          className="link-draw mt-8 min-h-11 cursor-pointer text-[12.5px] font-semibold uppercase tracking-[0.14em]"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (values, event) => {
        // The hidden field only an automated form filler completes. The server drops what has it.
        const website = new FormData(event?.target).get("website") ?? "";
        try {
          await apiFetch("/api/enquiries", { method: "POST", body: JSON.stringify({ ...values, website }) });
          setSent(true);
        } catch (error) {
          form.setError("root", { message: error instanceof Error && error.message ? error.message : "Your enquiry was not sent. Check your connection and try again." });
        }
      })}
      className="grid gap-x-6 gap-y-6 sm:grid-cols-2"
    >
      <Field label="Company name" error={errors.companyName?.message}>
        {(props) => <input {...props} autoComplete="organization" {...form.register("companyName")} />}
      </Field>
      <Field label="Your name" error={errors.contactName?.message}>
        {(props) => <input {...props} autoComplete="name" {...form.register("contactName")} />}
      </Field>
      <Field label="Business email" error={errors.email?.message}>
        {(props) => <input {...props} type="email" inputMode="email" autoComplete="email" placeholder="name@company.com" {...form.register("email")} />}
      </Field>
      <Field label="Phone" optional error={errors.phone?.message}>
        {(props) => <input {...props} type="tel" autoComplete="tel" placeholder="With the country code" {...form.register("phone")} />}
      </Field>
      <Field label="Roles you need to fill" error={errors.roles?.message} className="sm:col-span-2">
        {(props) => <input {...props} placeholder="Room attendants, kitchen stewards" {...form.register("roles")} />}
      </Field>
      <Field label="Industry" optional error={errors.industry?.message}>
        {(props) => (
          <select {...props} {...form.register("industry")}>
            <option value="">Choose an industry</option>
            {ENQUIRY_INDUSTRIES.map((industry) => (
              <option key={industry}>{industry}</option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Number of people" optional error={errors.headcount?.message}>
        {(props) => <input {...props} inputMode="numeric" placeholder="25" {...form.register("headcount")} />}
      </Field>
      <Field label="Country of work" optional error={errors.country?.message}>
        {(props) => <input {...props} autoComplete="country-name" placeholder="United Arab Emirates" {...form.register("country")} />}
      </Field>
      <Field label="When you need them" optional error={errors.timeline?.message}>
        {(props) => (
          <select {...props} {...form.register("timeline")}>
            <option value="">Choose a time</option>
            {ENQUIRY_TIMELINES.map((timeline) => (
              <option key={timeline}>{timeline}</option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Anything else we should know" optional error={errors.message?.message} className="sm:col-span-2">
        {(props) => <textarea {...props} rows={5} maxLength={3000} {...form.register("message")} className={cn(props.className, "py-3 leading-relaxed")} />}
      </Field>

      {/* Not drawn and not read out: only an automated form filler finds it. No label, so its text never shows up in a page reader or a search result. */}
      <div hidden aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="sm:col-span-2">
        {errors.root ? (
          <p role="alert" className="mb-5 border-l-2 border-dash-danger bg-white px-4 py-3 text-[15px]">
            {errors.root.message}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="group/btn inline-flex h-[54px] w-full cursor-pointer items-center justify-center gap-3 bg-midnight px-7 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-porcelain transition-[background-color,transform] duration-200 hover:bg-graphite active:scale-[0.97] disabled:cursor-default disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? "Sending…" : "Send enquiry"}
          {isSubmitting ? null : <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 ease-expo group-hover/btn:translate-x-1" strokeWidth={1.5} />}
        </button>
        <p className="mt-5 max-w-[60ch] text-[13.5px] leading-relaxed text-midnight/70">
          We use these details only to answer your enquiry. See the{" "}
          <Link href="/privacy" className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
