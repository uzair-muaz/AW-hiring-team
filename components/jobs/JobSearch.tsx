import Form from "next/form";
import { Search } from "lucide-react";
import { industries } from "@/lib/site";

const control =
  "h-[54px] w-full border border-midnight/45 bg-white px-4 text-[16px] text-midnight transition-colors duration-200 placeholder:text-midnight/60 hover:border-midnight focus:border-midnight focus:outline-2 focus:outline-offset-0 focus:outline-midnight sm:text-[15px]";

/** Search by words, sector and city. A plain GET form, so it works without JavaScript and can be shared as a link. */
export function JobSearch({
  q = "",
  sector = "",
  city = "",
  keep = {},
  cities,
}: {
  q?: string;
  sector?: string;
  city?: string;
  /** Other choices on the page (order, experience) that a new search should not lose. */
  keep?: Record<string, string>;
  cities: string[];
}) {
  return (
    <Form action="/jobs" key={`${q}|${sector}|${city}`} role="search" className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,1fr)_auto]">
      {Object.entries(keep).map(([name, value]) => (value ? <input key={name} type="hidden" name={name} value={value} /> : null))}
      <label className="col-span-2 lg:col-span-1">
        <span className="sr-only">Job title or keyword</span>
        <input type="search" name="q" defaultValue={q} maxLength={80} placeholder="Job title or keyword" className={control} />
      </label>
      <label>
        <span className="sr-only">Industry</span>
        <select name="sector" defaultValue={sector} className={control}>
          <option value="">All industries</option>
          {industries.map((industry) => (
            <option key={industry.key} value={industry.key}>
              {industry.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Location</span>
        <select name="city" defaultValue={city} className={control}>
          <option value="">All locations</option>
          {cities.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="inline-flex h-[54px] cursor-pointer items-center justify-center gap-3 bg-midnight px-7 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-porcelain transition-[background-color,transform] duration-200 hover:bg-graphite active:scale-[0.97] col-span-2 lg:col-span-1"
      >
        <Search aria-hidden="true" className="size-4" strokeWidth={1.75} />
        Search
      </button>
    </Form>
  );
}
