import Link from "next/link";
import { listLoans } from "@/lib/data";
import { money, relDays, window as win } from "@/lib/format";
import { LOAN_STATUS_LABEL, loanTone } from "@/lib/types";
import { Chip, SectionHead } from "@/components/ui";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "requested", label: "Requested" },
  { key: "approved", label: "Approved" },
  { key: "in_transit", label: "In transit" },
  { key: "on_view", label: "On view" },
  { key: "returned", label: "Returned" },
];

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; moved?: string }>;
}) {
  const sp = await searchParams;
  const status = sp.status ?? "all";
  const loans = await listLoans(status);
  const open = loans.filter((l) => ["requested", "approved", "in_transit", "on_view"].includes(l.status));

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <span className="label">03 — Loans</span>
            <span className="label">{open.length} open · {loans.length} in view</span>
          </div>
          <div className="split" style={{ paddingTop: 18, paddingBottom: 22 }}>
            <h1 className="h1">Loans in and out</h1>
            <div className="stack stack--10" style={{ paddingTop: 6 }}>
              <p className="body">
                A request becomes a loan when the desk approves it. Approval is a database write: the object is
                held in the same operation, so two borrowers cannot be promised the same object.
              </p>
              <div className="actions">
                <Link href="/request" className="btn btn--cobalt">
                  Log a request
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
        <div className="tabs">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.key === "all" ? "/loans" : `/loans?status=${t.key}`}
              data-active={status === t.key ? "true" : "false"}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <SectionHead n="03.1" title="Register" aside={`${loans.length} records`} />
        <div className="rows">
          {loans.length === 0 && (
            <div className="row" style={{ gridTemplateColumns: "1fr" }}>
              <span className="small">Nothing in this view yet.</span>
            </div>
          )}
          {loans.map((l, i) => (
            <Reveal key={l.id} delay={Math.min(i * 0.02, 0.3)}>
              <Link href={`/loans/${l.id}`} className="row row--loan row--link">
                <div>
                  <span className="row__title">{l.objectTitle}</span>
                  <div className="row__meta">
                    {l.ref} · {l.objectRef}
                  </div>
                </div>
                <div>
                  <span className="small">{l.partnerName}</span>
                  <div className="row__meta">{l.exhibitionTitle ?? "No exhibition"}</div>
                </div>
                <div className="c-window">
                  <span className="small mono">{win(l.opensAt, l.closesAt)}</span>
                  <div className="row__meta">{relDays(l.opensAt)}</div>
                </div>
                <div className="c-status">
                  <Chip tone={loanTone(l.status)}>{LOAN_STATUS_LABEL[l.status]}</Chip>
                </div>
                <div className="row__right c-partner">
                  <span className="small mono">{money(l.insuranceValue)}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
