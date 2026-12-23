"use client";

import { AdminGate } from "@/components/admin-gate";
import { FormField } from "@/components/form-field";
import { EmptyState, Facts, Notice, Page, PageHeader, Panel, SkeletonRows, Tag, table, type Tone } from "@/components/portal";
import { SideDrawer } from "@/components/side-drawer";
import { cn } from "@/lib/cn";
import { formatDate, formatRelative } from "@/lib/format";
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_LABEL, type EnquiryStatus } from "@/lib/forms/enquiry";
import { useEnquiries, useEnquiryStatusMutation } from "@/lib/hooks/queries";
import type { EmployerEnquiry } from "@/lib/types/api";
import { Button, Select } from "@radix-ui/themes";
import { useState } from "react";

const TONE: Record<EnquiryStatus, Tone> = { new: "accent", contacted: "info", closed: "neutral" };

export default function EnquiriesPage() {
  return (
    <AdminGate>
      <Enquiries />
    </AdminGate>
  );
}

function Enquiries() {
  const { data, isLoading, error } = useEnquiries();
  const [openId, setOpenId] = useState<string | null>(null);
  const enquiries = data?.enquiries ?? [];
  const waiting = enquiries.filter((enquiry) => enquiry.status === "new").length;

  return (
    <Page>
      <PageHeader
        title="Employer enquiries"
        description={
          !data || enquiries.length === 0 ? "Requests sent from the employers page of the website." : waiting > 0 ? `${waiting} new, waiting for an answer.` : "Every enquiry has been answered."
        }
      />
      {isLoading ? (
        <Panel flush>
          <SkeletonRows rows={4} label="Loading enquiries" />
        </Panel>
      ) : error ? (
        <Notice tone="danger">The enquiries did not load. Reload the page to try again.</Notice>
      ) : enquiries.length === 0 ? (
        <EmptyState title="No enquiries yet" description="When an employer fills in the form on the website, the request appears here and in your inbox." />
      ) : (
        <Panel flush>
          <div className={table.wrap}>
            <table className={table.root} data-stack="narrow" style={{ "--pt-action": "96px" } as React.CSSProperties}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Company</th>
                  <th scope="col" className={table.th}>Roles</th>
                  <th scope="col" className={cn(table.th, "text-right")}>People</th>
                  <th scope="col" className={table.th}>Received</th>
                  <th scope="col" className={table.th}>Status</th>
                  <th scope="col" className={table.th}>
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id} className={table.row}>
                    <td className={table.td} data-cell="main">
                      <p className="font-semibold">{enquiry.companyName}</p>
                      <p className="mt-0.5 text-[13px] text-dash-muted-strong">{enquiry.contactName}</p>
                    </td>
                    <td className={cn(table.td, "max-w-[22rem] text-dash-muted-strong")}>
                      <span className="line-clamp-2">{enquiry.roles}</span>
                    </td>
                    <td className={cn(table.td, "text-right tabular-nums")} data-label="People">
                      {enquiry.headcount ?? "–"}
                    </td>
                    <td className={cn(table.td, "whitespace-nowrap text-dash-muted-strong")} data-label="Received">
                      {formatRelative(enquiry.createdAt)}
                    </td>
                    <td className={table.td} data-label="Status">
                      <Tag tone={TONE[enquiry.status]}>{ENQUIRY_STATUS_LABEL[enquiry.status]}</Tag>
                    </td>
                    <td className={cn(table.td, "text-right")} data-cell="action">
                      <Button variant="outline" size="1" onClick={() => setOpenId(enquiry.id)}>
                        Open<span className="sr-only"> the enquiry from {enquiry.companyName}</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      <Details enquiry={enquiries.find((enquiry) => enquiry.id === openId)} onClose={() => setOpenId(null)} />
    </Page>
  );
}

function Details({ enquiry, onClose }: { enquiry?: EmployerEnquiry; onClose: () => void }) {
  const change = useEnquiryStatusMutation();
  if (!enquiry) return null;

  return (
    <SideDrawer
      open
      title={enquiry.companyName}
      description={`Received ${formatDate(enquiry.createdAt)}`}
      onClose={() => {
        change.reset();
        onClose();
      }}
      footer={
        <Button asChild>
          <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Your enquiry to AW-TEAM: ${enquiry.companyName}`)}`}>Answer by email</a>
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <FormField label="Status" error={change.error?.message}>
          <Select.Root value={enquiry.status} disabled={change.isPending} onValueChange={(status) => change.mutate({ id: enquiry.id, status: status as EnquiryStatus })}>
            <Select.Trigger />
            <Select.Content>
              {ENQUIRY_STATUSES.map((status) => (
                <Select.Item key={status} value={status}>
                  {ENQUIRY_STATUS_LABEL[status]}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </FormField>
        <Facts
          items={[
            { label: "Contact", value: enquiry.contactName },
            { label: "Email", value: enquiry.email },
            enquiry.phone ? { label: "Phone", value: enquiry.phone } : null,
            enquiry.country ? { label: "Country of work", value: enquiry.country } : null,
            enquiry.industry ? { label: "Industry", value: enquiry.industry } : null,
            enquiry.headcount ? { label: "People", value: enquiry.headcount } : null,
            enquiry.timeline ? { label: "Needed", value: enquiry.timeline } : null,
          ]}
        />
        <div>
          <h3 className="text-[13px] font-semibold text-dash-text">Roles</h3>
          <p className="mt-1.5 whitespace-pre-line break-words text-[14.5px] leading-relaxed text-dash-text">{enquiry.roles}</p>
        </div>
        {enquiry.message ? (
          <div>
            <h3 className="text-[13px] font-semibold text-dash-text">Message</h3>
            <p className="mt-1.5 whitespace-pre-line break-words text-[14.5px] leading-relaxed text-dash-text">{enquiry.message}</p>
          </div>
        ) : null}
      </div>
    </SideDrawer>
  );
}
