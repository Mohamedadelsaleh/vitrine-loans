import { requestFormData } from "@/lib/data";
import { SectionHead } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { createRequest } from "@/lib/actions";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing: "Pick an object and an institution before submitting.",
  dates: "Those dates could not be read. Use the date fields.",
  order: "The return date has to be after the dispatch date.",
  past: "A loan cannot start in the past.",
  long: "Loans longer than 400 days need a written agreement first.",
  who: "Add the name of the person requesting the loan.",
  conservation: "That object is in conservation and cannot travel.",
  overlap: "That object is already committed over those dates. Pick another window.",
};

function isoDate(offsetDays: number) {
  return new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
}

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; objectId?: string }>;
}) {
  const sp = await searchParams;
  const data = await requestFormData();
  const byDept = new Map<string, typeof data.objects>();
  for (const o of data.objects) {
    const list = byDept.get(o.department) ?? [];
    list.push(o);
    byDept.set(o.department, list);
  }

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <span className="label">06 — Request</span>
            <span className="label">{data.objects.length} objects available</span>
          </div>
          <div className="split" style={{ paddingTop: 18, paddingBottom: 26 }}>
            <h1 className="h1">Log a loan request</h1>
            <p className="body" style={{ paddingTop: 6 }}>
              A request is a record, not a promise. The desk approves it against the object&apos;s current status,
              and the database holds the object at that moment. Only objects in the building are listed here.
            </p>
          </div>
        </Reveal>

        {sp.error && <div className="notice" style={{ marginBottom: 24 }}>{ERRORS[sp.error] ?? "That request did not go through."}</div>}

        <form action={createRequest} className="form">
          <div className="field field--wide">
            <label htmlFor="objectId">Object</label>
            <select id="objectId" name="objectId" defaultValue={sp.objectId ?? ""} required>
              <option value="" disabled>
                Choose an object
              </option>
              {[...byDept.entries()].map(([dept, list]) => (
                <optgroup key={dept} label={dept}>
                  {list.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.ref} — {o.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="partnerId">Borrowing institution</label>
            <select id="partnerId" name="partnerId" required defaultValue="">
              <option value="" disabled>
                Choose an institution
              </option>
              {data.partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.city}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="exhibitionId">Exhibition (optional)</label>
            <select id="exhibitionId" name="exhibitionId" defaultValue="">
              <option value="">Not part of an exhibition</option>
              {data.exhibitions.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} — {e.venue}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="opensAt">Dispatch date</label>
            <input id="opensAt" name="opensAt" type="date" defaultValue={isoDate(30)} required />
          </div>

          <div className="field">
            <label htmlFor="closesAt">Return date</label>
            <input id="closesAt" name="closesAt" type="date" defaultValue={isoDate(120)} required />
          </div>

          <div className="field">
            <label htmlFor="requestedBy">Requested by</label>
            <input id="requestedBy" name="requestedBy" placeholder="Registrar name" required />
          </div>

          <div className="field">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" placeholder="Handling requirements, display conditions, courier preferences" />
          </div>

          <div className="field field--wide">
            <div className="actions" style={{ paddingTop: 6 }}>
              <button className="btn btn--cobalt" type="submit">
                Log request
              </button>
              <span className="field__hint">
                The request lands on the desk as “requested”. Nothing is committed until it is approved.
              </span>
            </div>
          </div>
        </form>

        <div className="section">
          <SectionHead n="06.1" title="What happens next" />
          <div className="g3" style={{ paddingTop: 18 }}>
            <div>
              <span className="label">01 — Check</span>
              <p className="small" style={{ marginTop: 8 }}>
                The object must be in store or on display, and free for the whole window. Overlapping commitments
                are refused at the point of entry.
              </p>
            </div>
            <div>
              <span className="label">02 — Hold</span>
              <p className="small" style={{ marginTop: 8 }}>
                Approval claims the object with a single conditional database update, so two registrars approving
                at the same moment cannot both succeed.
              </p>
            </div>
            <div>
              <span className="label">03 — Condition</span>
              <p className="small" style={{ marginTop: 8 }}>
                Dispatch and return each require a condition report. The trail stays with the loan, not in an inbox.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
