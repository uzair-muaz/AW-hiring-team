"use client";

import { AdminGate } from "@/components/admin-gate";
import { FormField } from "@/components/form-field";
import { EmptyState, Facts, Notice, Page, PageHeader, Panel, SkeletonRows, Tag, table, type Tone } from "@/components/portal";
import { SideDrawer } from "@/components/side-drawer";
import { cn } from "@/lib/cn";
import { REPORT_STATUSES, REPORT_STATUS_LABEL, type ReportStatus } from "@/lib/forms/offer-report";
import { formatDate, formatRelative } from "@/lib/format";
import { useOfferReports, useReportStatusMutation } from "@/lib/hooks/queries";
import type { OfferReport } from "@/lib/types/api";
import { Button, Select } from "@radix-ui/themes";
import { useState } from "react";

const TONE: Record<ReportStatus, Tone> = { new: "accent", checking: "info", closed: "neutral" };

export default function ReportsPage() {
  return (
    <AdminGate>
      <Reports />
    </AdminGate>
  );
}

function Reports() {
  const { data, isLoading, error } = useOfferReports();
  const [openId, setOpenId] = useState<string | null>(null);
  const reports = data?.reports ?? [];
  const waiting = reports.filter((report) => report.status === "new").length;

  return (
    <Page>
      <PageHeader
        title="Reported offers"
        description={waiting > 0 ? `${waiting} new, not looked at yet.` : "Offers made in our name that someone doubted, sent from the website’s check-an-offer page."}
      />
      {isLoading ? (
        <Panel flush>
          <SkeletonRows rows={4} label="Loading reports" />
        </Panel>
      ) : error ? (
        <Notice tone="danger">The reports did not load. Reload the page to try again.</Notice>
      ) : reports.length === 0 ? (
        <EmptyState title="Nothing reported" description="When someone reports an offer on the website, it appears here and in your inbox." />
      ) : (
        <Panel flush>
          <div className={table.wrap}>
            <table className={table.root} data-stack="narrow" style={{ "--pt-action": "96px" } as React.CSSProperties}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Offer from</th>
                  <th scope="col" className={table.th}>What happened</th>
                  <th scope="col" className={table.th}>Received</th>
                  <th scope="col" className={table.th}>Status</th>
                  <th scope="col" className={table.th}>
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className={table.row}>
                    <td className={cn(table.td, "max-w-[16rem]")} data-cell="main">
                      <p className="break-words font-semibold">{report.source}</p>
                      {report.askedForMoney ? <p className="mt-0.5 text-[13px] font-medium text-dash-danger">Asked for money</p> : null}
                    </td>
                    <td className={cn(table.td, "max-w-[24rem] text-dash-muted-strong")}>
                      <span className="line-clamp-2">{report.details}</span>
                    </td>
                    <td className={cn(table.td, "whitespace-nowrap text-dash-muted-strong")} data-label="Received">
                      {formatRelative(report.createdAt)}
                    </td>
                    <td className={table.td} data-label="Status">
                      <Tag tone={TONE[report.status]}>{REPORT_STATUS_LABEL[report.status]}</Tag>
                    </td>
                    <td className={cn(table.td, "text-right")} data-cell="action">
                      <Button variant="outline" size="1" onClick={() => setOpenId(report.id)}>
                        Open<span className="sr-only"> the report about {report.source}</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      <Details report={reports.find((report) => report.id === openId)} onClose={() => setOpenId(null)} />
    </Page>
  );
}

function Details({ report, onClose }: { report?: OfferReport; onClose: () => void }) {
  const change = useReportStatusMutation();
  if (!report) return null;

  return (
    <SideDrawer
      open
      title="Reported offer"
      description={`Received ${formatDate(report.createdAt)}`}
      onClose={() => {
        change.reset();
        onClose();
      }}
    >
      <div className="flex flex-col gap-6">
        <FormField label="Status" error={change.error?.message}>
          <Select.Root value={report.status} disabled={change.isPending} onValueChange={(status) => change.mutate({ id: report.id, status: status as ReportStatus })}>
            <Select.Trigger />
            <Select.Content>
              {REPORT_STATUSES.map((status) => (
                <Select.Item key={status} value={status}>
                  {REPORT_STATUS_LABEL[status]}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </FormField>
        <Facts
          items={[
            { label: "Offer from", value: <span className="break-words">{report.source}</span> },
            { label: "Asked for money", value: report.askedForMoney ? "Yes" : "Not said" },
            { label: "Job reference", value: report.reference ?? "None given" },
            { label: "Reported by", value: report.reporterName ?? "No name given" },
            { label: "Reach them at", value: report.reporterContact ? <span className="break-words">{report.reporterContact}</span> : "Nothing given" },
          ]}
        />
        <div>
          <h3 className="text-[13px] font-semibold text-dash-text">What happened</h3>
          <p className="mt-1.5 whitespace-pre-line break-words text-[14.5px] leading-relaxed text-dash-text">{report.details}</p>
        </div>
      </div>
    </SideDrawer>
  );
}
