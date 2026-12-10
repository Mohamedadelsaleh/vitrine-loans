import Link from "next/link";
import { getDesk } from "@/lib/data";
import { day, money, relDays, todayLine, window as win } from "@/lib/format";
import { OBJECT_STATUS_LABEL, objectTone, loanTone, LOAN_STATUS_LABEL } from "@/lib/types";
import { Chip, SectionHead } from "@/components/ui";
import { BarFill, Count, Reveal, Rule } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function DeskPage() {
  const d = await getDesk();
  const totalStatus = d.objectStatus.reduce((a, s) => a + s.n, 0) || 1;

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <span className="label">Meridian Museum of Decorative Arts · Collection desk</span>
            <span className="label">{todayLine()}</span>
          </div>
          <Rule delay={0.05} className="rule rule--ink" />
          <div className="split" style={{ paddingTop: 26, paddingBottom: 30 }}>
            <h1 className="display">
              Every object,
              <br />
              accounted for.
            </h1>
            <div className="stack stack--16" style={{ paddingTop: 8 }}>
              <p className="body">
                Loan requests, condition reports and shipments for a collection of {d.counts.objects} objects.
                Nothing leaves the building without a decision recorded here first.
              </p>
              <div className="actions">
                <Link href="/request" className="btn btn--cobalt">
                  Log a request
                </Link>
                <Link href="/loans" className="btn btn--ghost">
                  Open loans
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="stats">
            <div className="stat-cell">
              <div className="stat-cell__label label">Objects tracked</div>
              <Count value={d.counts.objects} />
              <div className="stat-cell__foot">{d.counts.onDisplay} on display in the building</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell__label label">Out of the building</div>
              <Count value={d.counts.onLoan} />
              <div className="stat-cell__foot">On loan or in transit</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell__label label">Awaiting decision</div>
              <Count value={d.counts.requested} />
              <div className="stat-cell__foot">Requests sitting with the desk</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell__label label">Overdue returns</div>
              <Count value={d.counts.overdue} />
              <div className="stat-cell__foot">
                {d.counts.conservation} in conservation, unavailable
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal delay={0.12}>
          <SectionHead n="02" title="Movements" aside="Next three weeks" href="/loans" hrefLabel="All loans" />
        </Reveal>
        <div className="split" style={{ paddingTop: 4 }}>
          <div>
            <div className="label" style={{ padding: "14px 0 6px" }}>
              Leaving the building
            </div>
            <div className="rows">
              {d.dispatches.length === 0 && <div className="row" style={{ gridTemplateColumns: "1fr" }}><span className="small">No dispatches approved for this window.</span></div>}
              {d.dispatches.map((l, i) => (
                <Reveal key={l.id} delay={0.02 * i}>
                  <Link href={`/loans/${l.id}`} className="row row--loan row--link">
                    <div>
                      <span className="row__title">{l.objectTitle}</span>
                      <div className="row__meta">
                        {l.objectRef} · {l.partnerName}
                      </div>
                    </div>
                    <div className="c-window">
                      <span className="small mono">{day(l.opensAt)}</span>
                      <div className="row__meta">{relDays(l.opensAt)}</div>
                    </div>
                    <div className="c-partner">
                      <span className="small">{l.exhibitionTitle ?? "No exhibition"}</span>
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
          </div>

          <div>
            <div className="label" style={{ padding: "14px 0 6px" }}>
              Due back
            </div>
            <div className="rows">
              {d.returns.length === 0 && <div className="row" style={{ gridTemplateColumns: "1fr" }}><span className="small">Nothing is out on view right now.</span></div>}
              {d.returns.map((l, i) => {
                const late = new Date(l.closesAt) < new Date();
                return (
                  <Reveal key={l.id} delay={0.02 * i}>
                    <Link href={`/loans/${l.id}`} className="row row--link" style={{ gridTemplateColumns: "1fr auto", gap: 12 }}>
                      <div>
                        <span className="row__title">{l.objectTitle}</span>
                        <div className="row__meta">
                          {l.partnerName} · {relDays(l.closesAt)}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span className="small mono">{day(l.closesAt)}</span>
                        <div style={{ marginTop: 4 }}>
                          <Chip tone={late ? "flag" : "plain"}>{late ? "Overdue" : "On view"}</Chip>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <Reveal delay={0.14}>
          <SectionHead n="03" title="Needs a decision" aside={`${d.counts.requested} waiting`} href="/loans?status=requested" hrefLabel="Review" />
        </Reveal>
        <div className="rows">
          {d.attention.pending.length === 0 && <div className="row" style={{ gridTemplateColumns: "1fr" }}><span className="small">The desk is clear.</span></div>}
          {d.attention.pending.map((l, i) => (
            <Reveal key={l.id} delay={0.02 * i}>
              <Link href={`/loans/${l.id}`} className="row row--loan row--link">
                <div>
                  <span className="row__title">{l.objectTitle}</span>
                  <div className="row__meta">
                    {l.ref} · requested by {l.requestedBy}
                  </div>
                </div>
                <div className="c-window">
                  <span className="small mono">{win(l.opensAt, l.closesAt)}</span>
                </div>
                <div className="c-partner">
                  <span className="small">{l.partnerName}</span>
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

      <section className="section">
        <Reveal delay={0.16}>
          <SectionHead n="04" title="Where the collection is" aside={`${d.departments.length} departments`} href="/collection" hrefLabel="Collection" />
        </Reveal>
        <div className="split" style={{ paddingTop: 18 }}>
          <div className="stack stack--10">
            {d.objectStatus.map((s, i) => (
              <Reveal key={s.status} delay={0.03 * i}>
                <div style={{ display: "grid", gridTemplateColumns: "150px 1fr 48px", gap: 16, alignItems: "center" }}>
                  <span className="small">{OBJECT_STATUS_LABEL[s.status]}</span>
                  <div className="bar">
                    <BarFill ratio={s.n / totalStatus} delay={0.05 * i} />
                  </div>
                  <span className="small mono" style={{ textAlign: "right" }}>
                    {s.n}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
          <div>
            <div className="rows">
              {d.departments.map((dep, i) => (
                <Reveal key={dep.department} delay={0.02 * i}>
                  <div className="row" style={{ gridTemplateColumns: "1fr 70px 70px" }}>
                    <span className="small">{dep.department}</span>
                    <span className="row__num" style={{ textAlign: "right" }}>
                      {dep.total}
                    </span>
                    <span className="row__num" style={{ textAlign: "right", color: dep.out > 0 ? "var(--cobalt)" : undefined }}>
                      {dep.out} out
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
