import Link from "next/link";
import { notFound } from "next/navigation";
import { getLoan } from "@/lib/data";
import { day, money, relDays, window as win } from "@/lib/format";
import { LOAN_STATUS_LABEL, loanTone, OBJECT_STATUS_LABEL, objectTone } from "@/lib/types";
import { Chip } from "@/components/ui";
import { Plate } from "@/components/plate";
import { Rise, Stamp } from "@/components/motion";
import { approveLoan, cancelLoan, declineLoan, dispatchLoan, receiveLoan, returnLoan } from "@/lib/actions";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  state: "That action is not open at this stage of the loan. Reload and check the current status.",
  unavailable: "The object is not available: it is already out, committed elsewhere or in conservation.",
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
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(20px,3vw,36px)" }}>
        <Rise>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}>
            <Link href="/loans" className="label">← The register</Link>
            <span className="label mono">{l.ref}</span>
          </div>
        </Rise>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.05fr) minmax(0,.95fr)", gap: "clamp(22px,4vw,56px)", marginTop: 22, alignItems: "start" }}>
          <div>
            <Rise delay={0.04}>
              <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
                {o && <Plate seed={o.seed} title={o.title} className="spec__plate" />}
                <div>
                  <h1 className="mid" style={{ fontSize: "clamp(24px,3.2vw,38px)" }}>{o ? o.title : l.objectTitle}</h1>
                  <p className="small" style={{ marginTop: 8 }}>
                    {o ? `${o.maker}, ${o.year} · ${o.ref}` : l.objectRef}
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    <Chip tone={loanTone(l.status)}>{LOAN_STATUS_LABEL[l.status]}</Chip>
                    {late && <Chip tone="flag">Overdue</Chip>}
                    {o && <Chip tone={objectTone(o.status)}>{OBJECT_STATUS_LABEL[o.status]}</Chip>}
                  </div>
                  {(sp.created || sp.moved) && (
                    <div style={{ marginTop: 14 }}>
                      <Stamp text={sp.moved ? `Moved · ${sp.moved.replace("_", " ")}` : "Request logged"} />
                    </div>
                  )}
                </div>
              </div>
            </Rise>

            <Rise delay={0.1}>
              <div className="marg" style={{ marginTop: 26 }}>
                <span className="label label--ink">The loan</span>
                <dl style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: "10px 16px", marginTop: 10 }}>
                  <dt className="label">Window</dt>
                  <dd className="small mono">{win(l.opensAt, l.closesAt)} · {relDays(l.opensAt)}</dd>
                  <dt className="label">Institution</dt>
                  <dd className="small">{partner?.name ?? l.partnerName}</dd>
                  <dt className="label">Exhibition</dt>
                  <dd className="small">{exhibition ? exhibition.title : "—"}</dd>
                  <dt className="label">Insurance</dt>
                  <dd className="small mono">{money(l.insuranceValue)}</dd>
                  <dt className="label">Crate</dt>
                  <dd className="small">{l.crate}</dd>
                  <dt className="label">Courier</dt>
                  <dd className="small">{l.courier}</dd>
                  <dt className="label">Requested by</dt>
                  <dd className="small">{l.requestedBy}</dd>
                </dl>
              </div>
            </Rise>

            {sp.error && <div className="notice" style={{ marginTop: 20 }}>{ERRORS[sp.error] ?? "That did not go through."}</div>}

            <Rise delay={0.14}>
              <div className="marg" style={{ marginTop: 24 }}>
                <span className="label label--ink">What happens next</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14, alignItems: "flex-end" }}>
                  {l.status === "requested" && (
                    <>
                      <form action={approveLoan}>
                        <input type="hidden" name="loanId" value={l.id} />
                        <button className="btn" type="submit">Approve and hold the object</button>
                      </form>
                      <form action={declineLoan}>
                        <input type="hidden" name="loanId" value={l.id} />
                        <button className="btn btn--ghost" type="submit">Decline</button>
                      </form>
                    </>
                  )}
                  {l.status === "approved" && (
                    <>
                      <form action={dispatchLoan} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                        <input type="hidden" name="loanId" value={l.id} />
                        <div className="field" style={{ minWidth: 170 }}>
                          <label htmlFor="grade">Condition</label>
                          <select id="grade" name="grade" defaultValue="A — stable">
                            <option>A — stable</option>
                            <option>B — minor wear</option>
                            <option>C — requires treatment</option>
                          </select>
                        </div>
                        <div className="field" style={{ minWidth: 150 }}>
                          <label htmlFor="examiner">Examiner</label>
                          <input id="examiner" name="examiner" defaultValue="H. Fahmy" />
                        </div>
                        <button className="btn" type="submit">Record dispatch</button>
                      </form>
                      <form action={cancelLoan}>
                        <input type="hidden" name="loanId" value={l.id} />
                        <button className="btn btn--flag" type="submit">Cancel loan</button>
                      </form>
                    </>
                  )}
                  {l.status === "in_transit" && (
                    <>
                      <form action={receiveLoan}>
                        <input type="hidden" name="loanId" value={l.id} />
                        <button className="btn" type="submit">Confirm installation</button>
                      </form>
                      <form action={returnLoan}>
                        <input type="hidden" name="loanId" value={l.id} />
                        <input type="hidden" name="grade" value="A — stable" />
                        <button className="btn btn--ghost" type="submit">Back in store</button>
                      </form>
                    </>
                  )}
                  {l.status === "on_view" && (
                    <form action={returnLoan} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                      <input type="hidden" name="loanId" value={l.id} />
                      <div className="field" style={{ minWidth: 170 }}>
                        <label htmlFor="grade">Condition on return</label>
                        <select id="grade" name="grade" defaultValue="A — stable">
                          <option>A — stable</option>
                          <option>B — minor wear</option>
                          <option>C — requires treatment</option>
                        </select>
                      </div>
                      <div className="field" style={{ minWidth: 150 }}>
                        <label htmlFor="examiner">Examiner</label>
                        <input id="examiner" name="examiner" defaultValue="H. Fahmy" />
                      </div>
                      <button className="btn" type="submit">Record return</button>
                    </form>
                  )}
                  {["returned", "declined", "cancelled"].includes(l.status) && (
                    <p className="small">This loan is closed. The object is back in the building and free for a new request.</p>
                  )}
                </div>
              </div>
            </Rise>
          </div>

          <Rise delay={0.08}>
            <div className="marg">
              <span className="label label--ink">The trail</span>
              <div className="ladder">
                {[...l.history].reverse().map((h, i) => (
                  <div className="ladder__step" key={`${h.at}-${i}`} data-first={i === 0 ? "true" : "false"}>
                    <span className="ladder__dot" aria-hidden />
                    <span>
                      <b style={{ fontWeight: 600, fontSize: 13 }}>
                        {LOAN_STATUS_LABEL[h.status as keyof typeof LOAN_STATUS_LABEL] ?? h.status}
                      </b>
                      <span className="small" style={{ display: "block" }}>{h.note}</span>
                      <span className="small" style={{ display: "block", color: "var(--ink-3)" }}>{h.by}</span>
                    </span>
                    <span className="small mono">{day(h.at)}</span>
                  </div>
                ))}
              </div>
            </div>

            {reports.length > 0 && (
              <div className="marg" style={{ marginTop: 24 }}>
                <span className="label label--ink">Examinations</span>
                <div className="ladder">
                  {reports.map((r) => (
                    <div className="ladder__step" key={r.id}>
                      <span className="ladder__dot" aria-hidden />
                      <span>
                        <b style={{ fontWeight: 600, fontSize: 13 }}>{r.grade}</b>
                        <span className="small" style={{ display: "block" }}>
                          {r.phase === "dispatch" ? "Dispatch" : "Return"} · {r.examiner}
                        </span>
                      </span>
                      <span className="small mono">{day(r.at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Rise>
        </div>
      </section>
    </div>
  );
}
