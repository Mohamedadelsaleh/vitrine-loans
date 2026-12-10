import Link from "next/link";
import { listPartners } from "@/lib/data";
import { SectionHead } from "@/components/ui";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function PartnersPage() {
  const rows = await listPartners();
  const totalLoans = rows.reduce((a, r) => a + r.loans, 0);

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <span className="label">05 — Partners</span>
            <span className="label">{totalLoans} loans on record</span>
          </div>
          <div className="split" style={{ paddingTop: 18, paddingBottom: 26 }}>
            <h1 className="h1">Institutions we lend to</h1>
            <p className="body" style={{ paddingTop: 6 }}>
              Every borrower is a record, not a name typed into a form. The register counts what each institution
              has borrowed, what it still holds, and what it has returned.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="section section--tight">
        <SectionHead n="05.1" title="Register" aside={`${rows.length} institutions`} />
        <div className="rows">
          {rows.map((r, i) => (
            <Reveal key={r.partner.id} delay={Math.min(i * 0.03, 0.25)}>
              <Link href={`/loans?status=all`} className="row row--partner row--link">
                <div>
                  <span className="row__title">{r.partner.name}</span>
                  <div className="row__meta">
                    {r.partner.contact} · partner since {r.partner.since}
                  </div>
                </div>
                <div className="c-city">
                  <span className="small">
                    {r.partner.city}, {r.partner.country}
                  </span>
                  <div className="row__meta">{r.partner.kind}</div>
                </div>
                <div>
                  <span className="small mono">{r.loans} loans</span>
                </div>
                <div className="c-loans">
                  <span className="small mono">{r.open} open</span>
                </div>
                <div className="row__right c-status">
                  <span className="small mono">{r.returned} back</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
