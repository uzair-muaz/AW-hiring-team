import { ParallaxImage } from "@/components/animations";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { images } from "@/lib/images";
import { candidatePath, employerPath, portal } from "@/lib/site";

function Steps({ items, rule, muted }: { items: typeof candidatePath; rule: string; muted: string }) {
  return (
    <ol className={cn("mt-10 border-t", rule)}>
      {items.map((step) => (
        <li key={step.title} className={cn("grid gap-x-8 gap-y-1 border-b py-4 xl:grid-cols-[13rem_1fr]", rule)}>
          <h3 className="font-semibold">{step.title}</h3>
          <p className={cn("text-[15px] leading-relaxed", muted)}>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

/** The two audiences, side by side and the same size: candidates on white, employers on midnight, pictures at opposite ends. */
export function Paths() {
  return (
    <div className="grid lg:grid-cols-2">
      <section id="candidates" className="flex flex-col bg-white text-midnight">
        <ParallaxImage src={images.aboutKitchen.src} alt={images.aboutKitchen.alt} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2]" />
        <div className="flex flex-1 flex-col px-6 py-16 md:px-10 lg:px-14 lg:py-24 lg:pl-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))]">
          <h2 className="t-display-lg max-w-[11ch]">Your skills deserve opportunity.</h2>
          <Steps items={candidatePath} rule="border-midnight/20" muted="text-midnight/75" />
          <div className="mt-auto pt-10">
            <Button href={portal.jobs} variant="dark">
              Find Opportunities
            </Button>
          </div>
        </div>
      </section>

      <section id="employers" className="flex flex-col-reverse bg-midnight lg:flex-col">
        <div className="flex flex-1 flex-col px-6 py-16 md:px-10 lg:px-14 lg:py-24 lg:pr-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))]">
          <h2 className="t-display-lg max-w-[11ch]">The right people make the difference.</h2>
          <Steps items={employerPath} rule="border-line" muted="text-stone" />
          <div className="mt-auto pt-10">
            <Button href="/employers">Hire Talent</Button>
          </div>
        </div>
        <ParallaxImage src={images.employers.src} alt={images.employers.alt} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2]" />
      </section>
    </div>
  );
}
