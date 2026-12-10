import Link from "next/link";
import { requestFormData } from "@/lib/data";
import { createRequest } from "@/lib/actions";
import { Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing: "Pick an object and an institution before sending.",
  dates: "Both dates are needed, in the form 2027-01-14.",
  order: "The closing date has to come after the opening date.",
  past: "A loan cannot open in the past.",
  long: "Loans longer than 400 days are handled by the director, not this form.",
  who: "Name the registrar making the request.",
  conservation: "That object is in conservation and cannot travel.",
  unavailable: "That object is already committed or out. Choose another.",
};

function today(offset = 0) {
  const d = new Date(Date.now() + offset * 86400000);
  return d.toISOString().slice(0, 10);
}

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ objectId?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const { objects, partners, exhibitions } = await requestFormData();
  const chosen = sp.objectId ?? "";

  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(24px,4vw,44px)" }}>
        <Rise>
          <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto" }}>
            <span className="label">New request</span>
            <h1 className="title" style={{ marginTop: 12 }}>
              Ask for an object.
            </h1>
            <p className="body" style={{ margin: "14px auto 0" }}>
              Fill the slip and the desk checks availability the moment you send it. Nothing is committed until a
              registrar approves the loan.
            </p>
          </div>
        </Rise>

        {sp.error && <div className="notice" style={{ marginTop: 24 }}>{ERRORS[sp.error] ?? "That did not go through."}</div>}

        <Rise delay={0.06}>
          <form action={createRequest} className="coupon" style={{ marginTop: 28 }}>
            <fieldset>
              <div className="field">
                <label htmlFor="objectId">Object</label>
                <select id="objectId" name="objectId" defaultValue={chosen} required>
                  <option value="">Choose from the shelves</option>
                  {objects.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.ref} · {o.title} — {o.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="partnerId">Borrowing institution</label>
                <select id="partnerId" name="partnerId" required>
                  <option value="">Choose an institution</option>
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="exhibitionId">For which show (optional)</label>
                <select id="exhibitionId" name="exhibitionId">
                  <option value="">Not part of a show</option>
                  {exhibitions.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title} — {e.venue}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                <div className="field">
                  <label htmlFor="opensAt">Opens</label>
                  <input id="opensAt" name="opensAt" type="date" defaultValue={today(30)} required />
                </div>
                <div className="field">
                  <label htmlFor="closesAt">Closes</label>
                  <input id="closesAt" name="closesAt" type="date" defaultValue={today(120)} required />
                </div>
              </div>

              <div className="field">
                <label htmlFor="requestedBy">Registrar</label>
                <input id="requestedBy" name="requestedBy" placeholder="Who is asking" required />
              </div>

              <div className="field">
                <label htmlFor="notes">Handling notes</label>
                <textarea id="notes" name="notes" placeholder="Crate, courier, climate, anything the desk should know" />
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                <button className="btn" type="submit">Send the request</button>
                <Link href="/collection" className="label">Look at the shelves first</Link>
              </div>
            </fieldset>
          </form>
        </Rise>
      </section>
    </div>
  );
}
