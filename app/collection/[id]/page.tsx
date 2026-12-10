import Link from "next/link";
import { notFound } from "next/navigation";
import { getObject } from "@/lib/data";
import { day, money, relDays, window as win } from "@/lib/format";
import { LOAN_STATUS_LABEL, OBJECT_STATUS_LABEL, loanTone, objectTone } from "@/lib/types";
import { Chip, SectionHead } from "@/components/ui";
import { Plate } from "@/components/plate";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function ObjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getObject(id);
  if (!data) notFound();
  const { object: o, loans, reports } = data;

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <Link href="/collection" className="label" style={{ color: "var(--cobalt)" }}>
              ← Collection
            </Link>
            <span className="label">{o.ref}</span>
          </div>
          <div className="split" style={{ paddingTop: 20, paddingBottom: 30 }}>
            <div>
              <h1 className="h1">{o.title}</h1>
              <p className="body" style={{ marginTop: 14 }}>
                {o.maker}, {o.year}. {o.medium}. {o.dimensions}.
              </p>
              <div className="actions" style={{ marginTop: 22 }}>
                <Chip tone={objectTone(o.status)}>{OBJECT_STATUS_LABEL[o.status]}</Chip>
                <span className="small">{o.location}</span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Plate seed={o.seed} title={o.title} className="plate plate--card" />
              <Plate seed={o.seed + 3} title={`${o.title}, detail`} className="plate plate--card" />
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section section--tight">
        <div className="split">
          <div>
            <SectionHead n="02.1" title="Record" />
            <dl className="kv" style={{ marginTop: 16 }}>
              <dt>Accession</dt>
              <dd className="mono">{o.ref}</dd>
              <dt>Department</dt>
              <dd>{o.department}</dd>
              <dt>Medium</dt>
              <dd>{o.medium}</dd>
              <dt>Dimensions</dt>
              <dd className="mono">{o.dimensions}</dd>
              <dt>Location</dt>
              <dd>{o.location}</dd>
              <dt>Valuation</dt>
              <dd className="mono">{money(o.value)}</dd>
              <dt>Notes</dt>
              <dd className="small">{o.notes}</dd>
            </dl>
          </div>
          <div>
            <SectionHead n="02.2" title="Condition" aside={`${reports.length} reports`} />
            <div className="timeline" style={{ marginTop: 16 }}>
              {reports.length === 0 && <p className="small" style={{ padding: "14px 0" }}>No condition report on file yet.</p>}
              {reports.slice(0, 5).map((r) => (
                <div className="tl" key={r.id}>
                  <span className="tl__when">{day(r.at)}</span>
                  <span className="tl__mark" />
                  <div>
                    <span className="h3">{r.grade}</span>
                    <div className="small" style={{ marginTop: 4 }}>
                      {r.phase === "dispatch" ? "At dispatch" : "On return"} · {r.examiner}
                    </div>
                    {r.notes && <p className="small" style={{ marginTop: 6 }}>{r.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHead n="02.3" title="Loan history" aside={`${loans.length} records`} href="/loans" hrefLabel="All loans" />
        <div className="rows">
          {loans.length === 0 && (
            <div className="row" style={{ gridTemplateColumns: "1fr" }}>
              <span className="small">This object has never left the building.</span>
            </div>
          )}
          {loans.map((l, i) => (
            <Reveal key={l.id} delay={Math.min(i * 0.03, 0.2)}>
              <Link href={`/loans/${l.id}`} className="row row--loan row--link">
                <div>
                  <span className="row__title">{l.partnerName}</span>
                  <div className="row__meta">
                    {l.ref} · {l.exhibitionTitle ?? "No exhibition"}
                  </div>
                </div>
                <div className="c-window">
                  <span className="small mono">{win(l.opensAt, l.closesAt)}</span>
                </div>
                <div className="c-partner">
                  <span className="small">{relDays(l.opensAt)}</span>
                </div>
                <div className="c-status">
                  <Chip tone={loanTone(l.status)}>{LOAN_STATUS_LABEL[l.status]}</Chip>
                </div>
                <div className="row__right c-value">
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
