import Link from "next/link";
import { notFound } from "next/navigation";
import { getLoan } from "@/lib/data";
import { day, money, relDays, window as win } from "@/lib/format";
import { LOAN_STATUS_LABEL, loanTone, objectTone, OBJECT_STATUS_LABEL } from "@/lib/types";
import { Chip, SectionHead } from "@/components/ui";
import { Plate } from "@/components/plate";
import { Reveal, Stamp } from "@/components/motion";
import { approveLoan, cancelLoan, declineLoan, dispatchLoan, receiveLoan, returnLoan } from "@/lib/actions";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  state: "That action is not available at this stage of the loan. Reload and check the current status.",
  unavailable: "The object is no longer available — it is out on loan, committed elsewhere or in conservation.",
  missing: "That record could not be found.",
};

export default async function LoanPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; moved?: string; error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const data = await getLoan(id);
  if (!data) notFound();
  const { loan: l, object: o, partner, exhibition, reports } = data;
  const late = new Date(l.closesAt) < new Date() && ["on_view", "in_transit"].includes(l.status);

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <Link href="/loans" className="label" style={{ color: "var(--cobalt)" }}>
              ← Loans
            </Link>
            <span className="label mono">{l.ref}</span>
          </div>
          <div className="split" style={{ paddingTop: 20, paddingBottom: 26 }}>
            <div>
              <h1 className="h1">{o ? o.title : l.objectTitle}</h1>
              <p className="body" style={{ marginTop: 14 }}>
                {o ? `${o.maker}, ${o.year}. ` : ""}
                Requested by {l.requestedBy} for {partner?.name ?? l.partnerName}
                {exhibition ? `, for “${exhibition.title}”` : ""}.
              </p>
              <div className="actions" style={{ marginTop: 20 }}>
                <Chip tone={loanTone(l.status)}>{LOAN_STATUS_LABEL[l.status]}</Chip>
                {late && <Chip tone="flag">Overdue</Chip>}
                {l.createdAt && (sp.created || sp.moved) && <Stamp text={sp.moved ? `Moved · ${sp.moved.replace("_", " ")}` : "Request logged"} />}
              </div>
            </div>
            <div className="stack stack--16">
              <dl className="kv">
                <dt>Window</dt>
                <dd className="mono">
                  {win(l.opensAt, l.closesAt)}
                  <span className="row__meta"> {relDays(l.opensAt)}</span>
                </dd>
                <dt>Institution</dt>
                <dd>{partner?.name ?? l.partnerName}</dd>
                <dt>Exhibition</dt>
                <dd>{exhibition ? exhibition.title : "—"}</dd>
                <dt>Insurance</dt>
                <dd className="mono">{money(l.insuranceValue)}</dd>
                <dt>Crate</dt>
                <dd>{l.crate}</dd>
                <dt>Courier</dt>
                <dd>{l.courier}</dd>
              </dl>
            </div>
          </div>
        </Reveal>

        {sp.error && <div className="notice" style={{ marginBottom: 22 }}>{ERRORS[sp.error] ?? "That did not work. Please try again."}</div>}

        <div className="band" style={{ padding: "20px 0", borderTop: "1px solid var(--ink)" }}>
          <div className="shell" style={{ padding: 0 }}>
            <div className="label" style={{ marginBottom: 14 }}>
              Next step
            </div>
            <div className="actions">
              {l.status === "requested" && (
                <>
                  <form action={approveLoan}>
                    <input type="hidden" name="loanId" value={l.id} />
                    <button className="btn btn--cobalt" type="submit">
                      Approve and hold object
                    </button>
                  </form>
                  <form action={declineLoan}>
                    <input type="hidden" name="loanId" value={l.id} />
                    <button className="btn btn--ghost" type="submit">
                      Decline
                    </button>
                  </form>
                </>
              )}
              {l.status === "approved" && (
                <>
                  <form action={dispatchLoan} className="actions" style={{ alignItems: "flex-end" }}>
                    <input type="hidden" name="loanId" value={l.id} />
                    <div className="field" style={{ minWidth: 190 }}>
                      <label htmlFor="grade">Condition at dispatch</label>
                      <select id="grade" name="grade" defaultValue="A — stable">
                        <option>A — stable</option>
                        <option>B — minor wear</option>
                        <option>C — requires treatment</option>
                      </select>
                    </div>
                    <div className="field" style={{ minWidth: 190 }}>
                      <label htmlFor="examiner">Examiner</label>
                      <input id="examiner" name="examiner" defaultValue="H. Fahmy" />
                    </div>
                    <button className="btn btn--cobalt" type="submit">
                      Record dispatch
                    </button>
                  </form>
                  <form action={cancelLoan}>
                    <input type="hidden" name="loanId" value={l.id} />
                    <button className="btn btn--flag" type="submit">
                      Cancel loan
                    </button>
                  </form>
                </>
              )}
              {l.status === "in_transit" && (
                <>
                  <form action={receiveLoan}>
                    <input type="hidden" name="loanId" value={l.id} />
                    <button className="btn btn--cobalt" type="submit">
                      Confirm installation
                    </button>
                  </form>
                  <form action={returnLoan} className="actions" style={{ alignItems: "flex-end" }}>
                    <input type="hidden" name="loanId" value={l.id} />
                    <input type="hidden" name="grade" value="A — stable" />
                    <button className="btn btn--ghost" type="submit">
                      Object returned to store
                    </button>
                  </form>
                </>
              )}
              {l.status === "on_view" && (
                <form action={returnLoan} className="actions" style={{ alignItems: "flex-end" }}>
                  <input type="hidden" name="loanId" value={l.id} />
                  <div className="field" style={{ minWidth: 190 }}>
                    <label htmlFor="grade">Condition on return</label>
                    <select id="grade" name="grade" defaultValue="A — stable">
                      <option>A — stable</option>
                      <option>B — minor wear</option>
                      <option>C — requires treatment</option>
                    </select>
                  </div>
                  <div className="field" style={{ minWidth: 190 }}>
                    <label htmlFor="examiner">Examiner</label>
                    <input id="examiner" name="examiner" defaultValue="H. Fahmy" />
                  </div>
                  <button className="btn btn--cobalt" type="submit">
                    Record return
                  </button>
                </form>
              )}
              {["returned", "declined", "cancelled"].includes(l.status) && (
                <span className="small">
                  This loan is closed. The object is back in the building and available for a new request.
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="split">
          <div>
            <SectionHead n="03.1" title="Trail" aside={`${l.history.length} entries`} />
            <div className="timeline" style={{ marginTop: 16 }}>
              {[...l.history].reverse().map((h, i) => (
                <Reveal key={`${h.at}-${i}`} delay={Math.min(i * 0.03, 0.2)}>
                  <div className="tl">
                    <span className="tl__when">{day(h.at)}</span>
                    <span className="tl__mark" />
                    <div>
                      <span className="h3">{LOAN_STATUS_LABEL[h.status as keyof typeof LOAN_STATUS_LABEL] ?? h.status}</span>
                      <div className="small" style={{ marginTop: 4 }}>
                        {h.note} · {h.by}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div>
            <SectionHead n="03.2" title="Object" />
            {o ? (
              <div className="stack stack--16" style={{ marginTop: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: 16, alignItems: "start" }}>
                  <Plate seed={o.seed} title={o.title} className="plate" />
                  <div>
                    <Link href={`/collection/${o.id}`} className="h3" style={{ display: "block" }}>
                      {o.title}
                    </Link>
                    <div className="small" style={{ marginTop: 4 }}>
                      {o.maker}, {o.year}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Chip tone={objectTone(o.status)}>{OBJECT_STATUS_LABEL[o.status]}</Chip>
                    </div>
                  </div>
                </div>
                <dl className="kv">
                  <dt>Accession</dt>
                  <dd className="mono">{o.ref}</dd>
                  <dt>Department</dt>
                  <dd>{o.department}</dd>
                  <dt>Location</dt>
                  <dd>{o.location}</dd>
                </dl>
                <div className="rows">
                  {reports.length === 0 && <span className="small">No condition report on this loan yet.</span>}
                  {reports.map((r) => (
                    <div key={r.id} className="row" style={{ gridTemplateColumns: "1fr auto" }}>
                      <div>
                        <span className="small">{r.grade}</span>
                        <div className="row__meta">
                          {r.phase === "dispatch" ? "Dispatch" : "Return"} · {r.examiner}
                        </div>
                      </div>
                      <span className="row__num">{day(r.at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="small" style={{ marginTop: 16 }}>Object record unavailable.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
