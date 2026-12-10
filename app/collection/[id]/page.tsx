import Link from "next/link";
import { notFound } from "next/navigation";
import { getObject } from "@/lib/data";
import { day, money, relDays, window as win } from "@/lib/format";
import { LOAN_STATUS_LABEL, OBJECT_STATUS_LABEL, loanTone, objectTone } from "@/lib/types";
import { Chip } from "@/components/ui";
import { Plate } from "@/components/plate";
import { Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function ObjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getObject(id);
  if (!data) notFound();
  const { object: o, loans, reports } = data;

  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(20px,3vw,36px)" }}>
        <Rise>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}>
            <Link href="/collection" className="label">← The collection</Link>
            <span className="label mono">{o.ref}</span>
          </div>
        </Rise>

        <div className="sheet" style={{ marginTop: 22 }}>
          <Rise>
            <Plate seed={o.seed} title={o.title} className="sheet__plate" />
            <p className="small" style={{ marginTop: 10 }}>
              Catalogue plate {String(o.seed).padStart(2, "0")} · {o.department}
            </p>
          </Rise>

          <div className="marginalia">
            <Rise delay={0.05}>
              <h1 className="title">{o.title}</h1>
              <p className="body" style={{ marginTop: 12 }}>
                {o.maker}, {o.year}. {o.medium}. {o.dimensions}.
              </p>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 16, flexWrap: "wrap" }}>
                <Chip tone={objectTone(o.status)}>{OBJECT_STATUS_LABEL[o.status]}</Chip>
                <span className="small">{o.location}</span>
              </div>
            </Rise>

            <Rise delay={0.1}>
              <div className="marg">
                <span className="label label--ink">The record</span>
                <dl>
                  <dt>Accession</dt><dd className="mono">{o.ref}</dd>
                  <dt>Department</dt><dd>{o.department}</dd>
                  <dt>Medium</dt><dd>{o.medium}</dd>
                  <dt>Dimensions</dt><dd className="mono">{o.dimensions}</dd>
                  <dt>Insurance</dt><dd className="mono">{money(o.value)}</dd>
                  <dt>Note</dt><dd className="small">{o.notes}</dd>
                </dl>
              </div>
            </Rise>

            <Rise delay={0.15}>
              <div className="marg">
                <span className="label label--ink">Condition ladder</span>
                <div className="ladder">
                  {reports.length === 0 && <p className="small" style={{ paddingTop: 8 }}>No examination on file.</p>}
                  {reports.map((r, i) => (
                    <div className="ladder__step" key={r.id} data-first={i === 0 ? "true" : "false"}>
                      <span className="ladder__dot" aria-hidden />
                      <span>
                        <b style={{ fontWeight: 600, fontSize: 13 }}>{r.grade}</b>
                        <span className="small" style={{ display: "block" }}>
                          {r.phase === "dispatch" ? "Recorded at dispatch" : "Recorded on return"} · {r.examiner}
                        </span>
                        {r.notes && <span className="small" style={{ display: "block", color: "var(--ink-3)" }}>{r.notes}</span>}
                      </span>
                      <span className="small mono">{day(r.at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Rise>

            <Rise delay={0.2}>
              <div className="marg">
                <span className="label label--ink">Travels</span>
                <div style={{ marginTop: 10 }}>
                  {loans.length === 0 && <p className="small">This object has never left the building.</p>}
                  {loans.map((l) => (
                    <Link key={l.id} href={`/loans/${l.id}`} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 14, padding: "12px 0", borderBottom: "1px solid var(--line)", alignItems: "baseline" }}>
                      <span>
                        <b style={{ fontWeight: 600, fontSize: 14 }}>{l.partnerName}</b>
                        <span className="small" style={{ display: "block" }}>
                          {l.exhibitionTitle ?? "No exhibition"} · {win(l.opensAt, l.closesAt)} · {relDays(l.opensAt)}
                        </span>
                      </span>
                      <Chip tone={loanTone(l.status)}>{LOAN_STATUS_LABEL[l.status]}</Chip>
                    </Link>
                  ))}
                </div>
                <div style={{ marginTop: 18 }}>
                  <Link href={`/request?objectId=${o.id}`} className="btn btn--ghost">Put this object forward</Link>
                </div>
              </div>
            </Rise>
          </div>
        </div>
      </section>
    </div>
  );
}
