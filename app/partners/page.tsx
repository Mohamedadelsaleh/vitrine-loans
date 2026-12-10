import { listPartners } from "@/lib/data";
import { Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function PartnersPage() {
  const rows = await listPartners();
  const open = rows.reduce((n, r) => n + r.open, 0);
  const loans = rows.reduce((n, r) => n + r.loans, 0);

  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(24px,4vw,44px)" }}>
        <Rise>
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: "clamp(20px,4vw,60px)", alignItems: "end" }}>
            <div>
              <span className="label">Institutions</span>
              <h1 className="title" style={{ marginTop: 12 }}>
                The people who
                <br />
                borrow from us.
              </h1>
            </div>
            <div>
              <p className="body">
                {rows.length} institutions on the register, {loans} loans between them, {open} open right now. Each
                entry carries its registrar and the year the relationship began.
              </p>
            </div>
          </div>
        </Rise>

        <div className="directory" style={{ marginTop: 30 }}>
          {rows.map((r, i) => (
            <Rise key={r.partner.id} delay={Math.min(i * 0.03, 0.25)}>
              <div className="dir">
                <div>
                  <span className="dir__name">{r.partner.name}</span>
                  <span className="dir__where">
                    {r.partner.city}, {r.partner.country} · {r.partner.kind} · since {r.partner.since}
                  </span>
                  <span className="small" style={{ display: "block", marginTop: 6 }}>{r.partner.contact}</span>
                </div>
                <div className="dir__counts">
                  <b>{r.open}</b>
                  open
                  <span className="small" style={{ display: "block", fontSize: 10 }}>
                    {r.loans} total · {r.returned} returned
                  </span>
                </div>
              </div>
            </Rise>
          ))}
        </div>
      </section>
    </div>
  );
}
