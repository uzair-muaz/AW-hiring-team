"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/Field";
import { apiFetch } from "@/lib/api/fetcher";
import { business } from "@/lib/business";
import { cn } from "@/lib/cn";
import { offerReportSchema, type OfferReportValues } from "@/lib/forms/offer-report";

const empty: OfferReportValues = { source: "", details: "", askedForMoney: false, reference: "", reporterName: "", reporterContact: "" };

/** A doubtful offer, reported with or without a name. It is saved for the recruiters and appears in their portal. */
export function ReportForm() {
  const [sent, setSent] = useState<{ canReply: boolean } | null>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const form = useForm<OfferReportValues>({ resolver: zodResolver(offerReportSchema), defaultValues: empty, mode: "onTouched" });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  if (sent) {
    return (
      <div className="border-t-2 border-champagne-ink bg-white px-6 py-10 sm:px-10 sm:py-14">
        <h3 ref={done} tabIndex={-1} className="t-display-md outline-none">
          Thank you. We have your report.
        </h3>
        <p className="mt-5 max-w-[52ch] text-midnight/75">
          Until you hear from us, do not pay and do not send documents.{" "}
          {sent.canReply
            ? `We answer within ${business.policy.complaintReply}, at the address or number you gave.`
            : "You left no contact details, so we cannot answer you, but we will look into the offer."}
        </p>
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
          await apiFetch("/api/offers/report", { method: "POST", body: JSON.stringify({ ...values, website }) });
          setSent({ canReply: Boolean(values.reporterContact) });
        } catch (error) {
          form.setError("root", { message: error instanceof Error && error.message ? error.message : "Your report was not sent. Check your connection and try again." });
        }
      })}
      className="grid gap-x-6 gap-y-6 sm:grid-cols-2"
    >
      <Field label="Who made the offer?" error={errors.source?.message} className="sm:col-span-2">
        {(props) => <input {...props} placeholder="A name, a phone number, an email address or a page" {...form.register("source")} />}
      </Field>
      <Field label="What happened?" error={errors.details?.message} className="sm:col-span-2">
        {(props) => (
          <textarea
            {...props}
            rows={5}
            maxLength={3000}
            placeholder="What they offered, what they asked you for, and when"
            {...form.register("details")}
            className={cn(props.className, "py-3 leading-relaxed")}
          />
        )}
      </Field>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] sm:col-span-2">
        <input type="checkbox" {...form.register("askedForMoney")} className="size-5 shrink-0 cursor-pointer accent-midnight [color-scheme:light]" />
        They asked me for money
      </label>
      <Field label="Job reference" optional error={errors.reference?.message} className="sm:col-span-2">
        {(props) => <input {...props} autoComplete="off" placeholder="If they gave you one" {...form.register("reference")} />}
      </Field>
      <Field label="Your name" optional error={errors.reporterName?.message}>
        {(props) => <input {...props} autoComplete="name" {...form.register("reporterName")} />}
      </Field>
      <Field label="How we can reach you" optional error={errors.reporterContact?.message}>
        {(props) => <input {...props} placeholder="Email address or phone number" {...form.register("reporterContact")} />}
      </Field>

      {/* Not drawn and not read out: only an automated form filler finds it. */}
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
          {isSubmitting ? "Sending…" : "Send the report"}
          {isSubmitting ? null : <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 ease-expo group-hover/btn:translate-x-1" strokeWidth={1.5} />}
        </button>
        <p className="mt-5 max-w-[60ch] text-[13.5px] leading-relaxed text-midnight/70">
          Do not put passport numbers or bank details in the form. See the{" "}
          <Link href="/privacy" className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
