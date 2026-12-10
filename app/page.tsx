import Link from "next/link";
import { getDesk } from "@/lib/data";
import { day, money, relDays, todayLine, window as win } from "@/lib/format";
import { LOAN_STATUS_LABEL, OBJECT_STATUS_LABEL, loanTone, objectTone } from "@/lib/types";
import { Chip } from "@/components/ui";
import { Count, Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function DeskPage() {
  const d = await getDesk();
  const out = d.counts.onLoan;
  const total = d.counts.objects || 1;

  return (
    <div>
      <section className="cover">
        <div className="wrap cover__in">
          <div className="cover__top">
            <span>Collection &amp; loan desk</span>
            <span>{todayLine()}</span>
          </div>
          <Rise>
            <h1 className="mega cover__title">
              Every object,
              <br />
              <em>accounted for.</em>
            </h1>
          </Rise>
          <p className="cover__aside">
            {out} of {total} objects are away from the building. Nothing travels without a decision recorded at
            this desk first.
          </p>
          <div className="cover__rule" />
          <div className="cover__acts">
            <Link href="/request" className="btn btn--bone">
              Log a request
            </Link>
            <Link href="/loans" className="btn" style={{ background: "transparent", borderColor: "rgba(247,243,234,.55)" }}>
              Read the register
            </Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="figures">
          <div className="figure-cell">
            <span className="label">In the collection</span>
            <Count value={d.counts.objects} />
            <p>{d.counts.onDisplay} on display in the galleries</p>
          </div>
          <div className="figure-cell">
            <span className="label">Away</span>
            <Count value={out} />
            <p>On loan or in transit</p>
          </div>
          <div className="figure-cell">
            <span className="label">Awaiting decision</span>
            <Count value={d.counts.requested} />
            <p>Requests sitting at the desk</p>
          </div>
          <div className="figure-cell">
            <span className="label">Overdue</span>
            <Count value={d.counts.overdue} />
            <p>Past their return date</p>
          </div>
          <div className="figure-cell">
            <span className="label">In conservation</span>
            <Count value={d.counts.conservation} />
            <p>Out of the loan programme</p>
          </div>
        </div>

        <section className="section">
          <div className="split">
            <div>
              <div className="kicker">
                <span className="label label--ink">Leaving the building</span>
              </div>
              <div style={{ marginTop: 18 }}>
                {d.dispatches.length === 0 && <p className="small">Nothing is packed for departure in the next three weeks.</p>}
                {d.dispatches.map((l, i) => (
                  <Rise key={l.id} delay={i * 0.04}>
                    <Link href={`/loans/${l.id}`} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 18, padding: "16px 0", borderBottom: "1px solid var(--line)", alignItems: "baseline" }}>
                      <div>
                        <span className="mid" style={{ display: "block" }}>{l.objectTitle}</span>
                        <span className="small">
                          {l.partnerName}
                          {l.exhibitionTitle ? ` · ${l.exhibitionTitle}` : ""} · {l.objectRef}
                        </span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span className="small mono" style={{ display: "block" }}>{day(l.opensAt)}</span>
                        <span className="small" style={{ color: "var(--ink-3)" }}>{relDays(l.opensAt)}</span>
                      </div>
                    </Link>
                  </Rise>
                ))}
              </div>
            </div>

            <div>
              <div className="kicker">
                <span className="label label--ink">Due back</span>
              </div>
              <div style={{ marginTop: 18 }}>
                {d.returns.length === 0 && <p className="small">Nothing is out on view.</p>}
                {d.returns.map((l, i) => {
                  const late = new Date(l.closesAt) < new Date();
                  return (
                    <Rise key={l.id} delay={i * 0.04}>
                      <Link href={`/loans/${l.id}`} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 14, padding: "16px 0", borderBottom: "1px solid var(--line)", alignItems: "baseline" }}>
                        <div>
                          <span className="mid" style={{ display: "block" }}>{l.objectTitle}</span>
                          <span className="small">{l.partnerName} · {l.exhibitionTitle ?? "no exhibition"}</span>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <span className="small mono" style={{ display: "block" }}>{day(l.closesAt)}</span>
                          <Chip tone={late ? "flag" : "plain"}>{late ? "Overdue" : LOAN_STATUS_LABEL[l.status]}</Chip>
                        </div>
                      </Link>
                    </Rise>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="kicker">
            <span className="label label--ink">Waiting on a decision</span>
          </div>
          <div style={{ marginTop: 8 }}>
            {d.attention.pending.length === 0 && <p className="small" style={{ paddingTop: 12 }}>The desk is clear.</p>}
            {d.attention.pending.map((l, i) => (
              <Rise key={l.id} delay={i * 0.04}>
                <Link href={`/loans/${l.id}`} className="drow">
                  <span className="mid">{l.objectTitle}</span>
                  <span className="small">{l.partnerName}</span>
                  <span className="small mono">{win(l.opensAt, l.closesAt)}</span>
                  <Chip tone={loanTone(l.status)}>{LOAN_STATUS_LABEL[l.status]}</Chip>
                </Link>
              </Rise>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="split">
            <div>
              <div className="kicker">
                <span className="label label--ink">Where the collection is</span>
              </div>
              <div className="stack" style={{ marginTop: 18, gap: 0 }}>
                {d.objectStatus.map((s, i) => (
                  <Rise key={s.status} delay={i * 0.03}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)", alignItems: "baseline" }}>
                      <span style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                        <span className="mid" style={{ minWidth: 46 }}>{s.n}</span>
                        <span className="small">{OBJECT_STATUS_LABEL[s.status]}</span>
                      </span>
                      <Chip tone={objectTone(s.status)}>{Math.round((s.n / total) * 100)}%</Chip>
                    </div>
                  </Rise>
                ))}
              </div>
            </div>
            <div>
              <div className="kicker">
                <span className="label label--ink">By department</span>
              </div>
              <div className="stack" style={{ marginTop: 18, gap: 0 }}>
                {d.departments.map((dep) => (
                  <div key={dep.department} style={{ display: "grid", gridTemplateColumns: "1fr auto", padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
                    <span className="small">{dep.department}</span>
                    <span className="small mono">{dep.total} · {dep.out} away</span>
                  </div>
                ))}
              </div>
              <p className="small" style={{ marginTop: 16 }}>
                Figures are computed from the database on every request. {money(0).slice(0, 3)} values are the
                recorded insurance for each object.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
