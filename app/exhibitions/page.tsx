import Link from "next/link";
import { listExhibitions } from "@/lib/data";
import { day, relDays, window as win } from "@/lib/format";
import { SectionHead } from "@/components/ui";
import { BarFill, Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function ExhibitionsPage() {
  const rows = await listExhibitions();
  const live = rows.filter((r) => new Date(r.exhibition.opensAt) <= new Date() && new Date(r.exhibition.closesAt) >= new Date());

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <span className="label">04 — Exhibitions</span>
            <span className="label">{live.length} open now</span>
          </div>
          <div className="split" style={{ paddingTop: 18, paddingBottom: 26 }}>
            <h1 className="h1">Where the objects go</h1>
            <p className="body" style={{ paddingTop: 6 }}>
              Each exhibition is a commitment of objects, dates and an institution. The bar shows how much of the
              agreed checklist is already on the wall.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="section section--tight">
        <SectionHead n="04.1" title="Calendar" aside={`${rows.length} exhibitions`} />
        <div className="rows">
          {rows.map((r, i) => {
            const ratio = r.exhibition.targetObjects ? r.objects / r.exhibition.targetObjects : 0;
            const upcoming = new Date(r.exhibition.opensAt) > new Date();
            return (
              <Reveal key={r.exhibition.id} delay={Math.min(i * 0.03, 0.25)}>
                <div className="row" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr) 190px 190px" }}>
                  <div>
                    <span className="row__title">{r.exhibition.title}</span>
                    <div className="row__meta">
                      {r.partnerName} · {r.exhibition.venue}
                    </div>
                  </div>
                  <div>
                    <span className="small mono">{win(r.exhibition.opensAt, r.exhibition.closesAt)}</span>
                    <div className="row__meta">{upcoming ? relDays(r.exhibition.opensAt) : "open"}</div>
                  </div>
                  <div>
                    <div className="bar">
                      <BarFill ratio={ratio} delay={0.05 * i} />
                    </div>
                    <div className="row__meta mono" style={{ marginTop: 6 }}>
                      {r.objects} of {r.exhibition.targetObjects} objects committed
                    </div>
                  </div>
                  <div className="row__right">
                    <span className="small">{r.out} currently on view</span>
                    <div className="row__meta">{day(r.exhibition.closesAt)} closes</div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="section">
        <SectionHead n="04.2" title="From the register" href="/loans" hrefLabel="All loans" />
        <p className="body" style={{ paddingTop: 14 }}>
          Loan records carry the exhibition they serve, so a checklist and the loan register can never disagree.
          Open a loan to see which object is committed to which wall.
        </p>
        <div className="actions" style={{ marginTop: 18 }}>
          <Link href="/loans?status=open" className="btn btn--ghost">
            Open loans
          </Link>
          <Link href="/request" className="btn">
            Log a request
          </Link>
        </div>
      </section>
    </div>
  );
}
