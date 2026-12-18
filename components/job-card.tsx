import { Badge, Card, Flex, Heading, Text } from "@radix-ui/themes";
import Link from "next/link";
import { formatUtcDate } from "@/lib/format";
import type { JobListItem } from "@/lib/types/api";

export function JobCard({ job, reasons = [] }: { job: JobListItem; reasons?: string[] }) {
  return (
    <Card asChild>
      <Link href={`/dashboard/jobs/${job.slug}`}>
        <Flex direction="column" gap="2">
          <Flex justify="between" align="start" gap="3">
            <Heading size="3">{job.title}</Heading>
            <Flex gap="1">
              {job.applied ? <Badge color="green">Applied</Badge> : null}
              {job.saved ? <Badge color="amber">Saved</Badge> : null}
            </Flex>
          </Flex>
          <Text size="2" color="gray">
            {job.companyName} · {job.category}
          </Text>
          <Text size="2">
            {[job.city, job.region].filter(Boolean).join(", ") || "Location flexible"} ·{" "}
            {job.workMode.replace("_", " ")} · {job.employmentType.replaceAll("_", " ")}
          </Text>
          {(job.salaryMin || job.salaryMax) && (
            <Text size="2" weight="medium">
              ${job.salaryMin?.toLocaleString() ?? "?"} – ${job.salaryMax?.toLocaleString() ?? "?"}
            </Text>
          )}
          {reasons.length > 0 ? (
            <Text size="1" color="indigo">
              {reasons.join(" · ")}
            </Text>
          ) : null}
          <Text size="1" color="gray">
            {job.publishedAt ? `Posted ${formatUtcDate(job.publishedAt)}` : "Draft"}
            {job.distanceKm != null ? ` · ${job.distanceKm} km` : ""}
          </Text>
        </Flex>
      </Link>
    </Card>
  );
}