import { Container, Eyebrow, Photo, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { stories } from "@/lib/site";

/**
 * Candidate stories, in their own words. The section renders nothing until lib/site.ts holds
 * at least one genuine story, so the page never shows an invented testimonial or an empty frame.
 * A story with a photograph is set beside it; one without is set as a quotation alone.
 */
export function Stories() {
  if (stories.length === 0) return null;
  return (
    <section id="stories" className="bg-midnight py-24 lg:py-36">
      <Container>
        <Eyebrow>Candidate stories</Eyebrow>
        <h2 className="t-display-lg mt-8">In their own words.</h2>

        <div className="mt-14 flex flex-col gap-20 lg:mt-24 lg:gap-28">
          {stories.map((story, n) => (
            <figure key={story.name} className="grid items-center gap-x-10 gap-y-10 lg:grid-cols-12">
              {story.photo ? (
                <Photo
                  image={images[story.photo]}
                  sizes="(min-width: 1024px) 34vw, 100vw"
                  className={`aspect-[4/5] lg:col-span-4 ${n % 2 ? "lg:order-2 lg:col-start-9" : ""}`}
                />
              ) : null}
              <div className={story.photo ? (n % 2 ? "lg:col-span-7" : "lg:col-span-7 lg:col-start-6") : "lg:col-span-9"}>
                <blockquote className="t-display-md text-porcelain">“{story.quote}”</blockquote>
                <figcaption className="mt-8 border-t border-line pt-6">
                  <p className="text-[15px] font-semibold text-porcelain">{story.name}</p>
                  <p className="mt-1 text-[15px] text-stone">
                    {story.role} · {story.placement}
                  </p>
                  {story.video ? (
                    <TextLink href={story.video} className="mt-4">
                      Watch the film
                    </TextLink>
                  ) : null}
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
