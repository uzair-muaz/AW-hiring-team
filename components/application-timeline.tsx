"use client";

import { Badge, Flex, Text } from "@radix-ui/themes";
import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { formatUtcDate } from "@/lib/format";
import type { ApplicationStatus } from "@/lib/types/api";

type Event = {
  id: string;
  status: ApplicationStatus;
  note: string | null;
  createdAt: string;
};

export function ApplicationTimeline({ events }: { events: Event[] }) {
  return (
    <Flex direction="column" gap="4">
      {events.map((event, index) => (
        <Flex key={event.id} direction="column" gap="1">
          <Badge color={index === events.length - 1 ? "indigo" : "gray"} variant="soft">
            {APPLICATION_STATUS_LABEL[event.status]}
          </Badge>
          {event.note ? <Text size="2">{event.note}</Text> : null}
          <Text size="1" color="gray">
            {formatUtcDate(event.createdAt)}
          </Text>
        </Flex>
      ))}
    </Flex>
  );
}