import Link from "next/link";
import { listLoans } from "@/lib/data";
import { day, money, relDays } from "@/lib/format";
import { LOAN_STATUS_LABEL, loanTone } from "@/lib/types";
import { Chip } from "@/components/ui";
import { BarIn, Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "all", label: "Everything" },
  { key: "open", label: "Open" },
  { key: "requested", label: "Requested" },
  { key: "approved", label: "Approved" },
  { key: "in_transit", label: "In transit" },
  { key: "on_view", label: "On view" },
  { key: "returned", label: "Returned" },
];

function monthsBetween(a: Date, b: Date) {
  const out: { label: string; at: number }[] = [];
  const d = new Date(a.getFullYear(), a.getMonth(), 1);
  while (d <= b) {
    out.push({
      label: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(d),
      at: d.getTime(),
    });
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const status = sp.status ?? "all";
  const loans = await listLoans(status);

  const now = Date.now();
  const starts = loans.map((l) => new Date(l.opensAt).getTime()).concat(now);
  const ends = loans.map((l) => new Date(l.closesAt).getTime()).concat(now);
  const min = Math.min(...starts);
  const max = Math.max(...ends);
  const span = Math.max(max - min, 86400000);
  const pos = (t: number) => ((t - min) / span) * 100;
  const months = monthsBetween(new Date(min), new Date(max));
  const open = loans.filter((l) => ["requested", "approved", "in_transit", "on_view"].includes(l.status));

  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(24px,4vw,44px)" }}>
        <Rise>
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: "clamp(20px,4vw,60px)", alignItems: "end" }}>
            <div>
              <span className="label">The register</span>
              <h1 className="title" style={{ marginTop: 12 }}>
                Every loan, on one
                <br />
                time line.
              </h1>
            </div>
            <div>
              <p className="body">
                Each bar is one loan, drawn across the months it occupies. Open a bar to approve it, record
                condition or close it. {open.length} loans are open today.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
                {TABS.map((t) => (
                  <Link key={t.key} href={t.key === "all" ? "/loans" : `/loans?status=${t.key}`} className={status === t.key ? "chip chip--ink" : "chip"}>
                    {t.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Rise>

        <div style={{ marginTop: 30 }}>
          <div className="scale">
            <span className="label">Object · institution</span>
            <div className="scale__months">
              {months.map((m) => (
                <span key={m.at}>{m.label}</span>
              ))}
            </div>
          </div>
          {loans.length === 0 && <p className="small" style={{ paddingTop: 16 }}>Nothing in this view.</p>}
          {loans.map((l, i) => {
            const late = new Date(l.closesAt).getTime() < now && ["on_view", "in_transit"].includes(l.status);
            const left = pos(new Date(l.opensAt).getTime());
            const width = pos(new Date(l.closesAt).getTime()) - left;
            return (
              <Rise key={l.id} delay={Math.min(i * 0.025, 0.25)}>
                <Link href={`/loans/${l.id}`} className="lane">
                  <div className="lane__name">
                    {l.objectTitle}
                    <span>
                      {l.partnerName} · {l.ref}
                    </span>
                  </div>
                  <div>
                    <div className="track">
                      <BarIn
                        left={left}
                        width={width}
                        tone={late ? "overdue" : l.status}
                        label={late ? "overdue" : LOAN_STATUS_LABEL[l.status]}
                        delay={Math.min(i * 0.03, 0.3)}
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 4 }}>
                      <span className="lane__note">{day(l.opensAt)} → {day(l.closesAt)}</span>
                      <span className="lane__note">{money(l.insuranceValue)} · {relDays(l.closesAt)}</span>
                    </div>
                  </div>
                </Link>
              </Rise>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 22 }}>
          <Chip tone="plain">Requested</Chip>
          <Chip tone="flag">Approved</Chip>
          <Chip tone="cobalt">In transit / on view</Chip>
          <Chip tone="ink">Overdue</Chip>
        </div>
      </section>
    </div>
  );
}
