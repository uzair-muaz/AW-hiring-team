import { Button, Container, Eyebrow } from "@/components/ui";
import { portal } from "@/lib/site";

export default function RoleNotFound() {
  return (
    <section className="bg-midnight">
      <Container className="flex min-h-[70svh] flex-col justify-center pb-20 pt-36">
        <Eyebrow>Find jobs</Eyebrow>
        <h1 className="t-display-lg mt-8 max-w-[16ch]">This role is not here.</h1>
        <p className="t-lead mt-7 max-w-[48ch] text-stone">It may have been taken down, or the address may be wrong. The roles open now are on the jobs page.</p>
        <Button href={portal.jobs} className="mt-10 self-start">
          View All Jobs
        </Button>
      </Container>
    </section>
  );
}
