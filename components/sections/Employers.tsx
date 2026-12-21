import { ParallaxImage } from "@/components/animations";
import { Button, Container, Eyebrow } from "@/components/ui";
import { images } from "@/lib/images";
import { employerPoints } from "@/lib/site";

/** The employer's section: what AW does for a business that needs people, and how to start. */
export function Employers() {
  return (
    <section id="employers" className="bg-midnight py-24 lg:py-40">
      <Container className="grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
        <ParallaxImage
          src={images.employers.src}
          alt={images.employers.alt}
          sizes="(min-width: 1024px) 46vw, 100vw"
          className="aspect-[3/2] lg:col-span-6 lg:aspect-[4/5]"
          imageClassName="object-[56%_50%]"
        />

        <div className="lg:col-span-5 lg:col-start-8">
          <Eyebrow>For employers</Eyebrow>
          <h2 className="t-display-lg mt-8">Build your workforce with the right people.</h2>
          <p className="t-lead mt-8 max-w-[46ch] text-stone">
            AW connects employers in the Middle East with African talent for operational and general workforce roles.
          </p>

          <ol className="mt-10 border-t border-line">
            {employerPoints.map((point) => (
              <li key={point.title} className="border-b border-line py-5">
                <h3 className="text-[16px] font-semibold text-porcelain">{point.title}</h3>
                <p className="mt-1.5 max-w-[50ch] text-[15px] leading-relaxed text-stone">{point.description}</p>
              </li>
            ))}
          </ol>

          <Button href="#contact" className="mt-10 w-full sm:w-auto">
            Make an Enquiry
          </Button>
        </div>
      </Container>
    </section>
  );
}
