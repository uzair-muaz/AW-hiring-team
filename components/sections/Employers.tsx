import { ParallaxImage } from "@/components/animations";
import { Button, Container, Eyebrow, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { employerPoints, site } from "@/lib/site";

/** For employers: what AW-TEAM does and how to start. */
export function Employers() {
  return (
    <section id="employers" className="bg-midnight py-24 lg:py-40">
      <Container className="grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
        <ParallaxImage
          src={images.employers.src}
          alt={images.employers.alt}
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="aspect-[3/2] lg:col-span-7"
        />

        <div className="lg:col-span-5 lg:pl-6 xl:pl-10">
          <Eyebrow>For employers</Eyebrow>
          <h2 className="t-display-lg mt-8">Build your workforce with the right people.</h2>
          <p className="t-lead mt-8 max-w-[46ch] text-stone">
            {site.name} recruits skilled and operational staff from African countries for employers in the United Arab Emirates.
          </p>

          <ol className="mt-10 border-t border-line">
            {employerPoints.map((point) => (
              <li key={point.title} className="border-b border-line py-5">
                <h3 className="text-[16px] font-semibold text-porcelain">{point.title}</h3>
                <p className="mt-1.5 max-w-[50ch] text-[15px] leading-relaxed text-stone">{point.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
            <Button href="/employers">For Employers</Button>
            <TextLink href="/employers#enquiry">Send an enquiry</TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
