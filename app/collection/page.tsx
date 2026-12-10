import Link from "next/link";
import { listObjects, objectFacets } from "@/lib/data";
import { money } from "@/lib/format";
import { OBJECT_STATUS_LABEL, objectTone } from "@/lib/types";
import { Chip, SectionHead } from "@/components/ui";
import { Plate } from "@/components/plate";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "on_display", label: "On display" },
  { key: "in_store", label: "In store" },
  { key: "committed", label: "Committed" },
  { key: "on_loan", label: "On loan" },
  { key: "in_transit", label: "In transit" },
  { key: "conservation", label: "Conservation" },
];

export default async function CollectionPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; department?: string }>;
}) {
  const sp = await searchParams;
  const status = sp.status ?? "all";
  const q = sp.q ?? "";
  const department = sp.department ?? "all";
  const [objects, facets] = await Promise.all([listObjects({ q, status, department }), objectFacets()]);
  const qs = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ status, q, department, ...patch });
    [...p.entries()].forEach(([k, v]) => {
      if (!v || v === "all") p.delete(k);
    });
    const s = p.toString();
    return s ? `/collection?${s}` : "/collection";
  };

  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <Reveal>
          <div className="between">
            <span className="label">02 — Collection</span>
            <span className="label">{objects.length} objects listed</span>
          </div>
          <div className="split" style={{ paddingTop: 18, paddingBottom: 22 }}>
            <h1 className="h1">The catalogue</h1>
            <form action="/collection" method="get" className="field" style={{ paddingTop: 6 }}>
              <label htmlFor="q">Search by title, maker or accession number</label>
              <input id="q" name="q" defaultValue={q} placeholder="e.g. ikat, Said, VIT.1958" />
              <input type="hidden" name="status" value={status} />
              {department !== "all" && <input type="hidden" name="department" value={department} />}
            </form>
          </div>
        </Reveal>

        <div className="tabs">
          {FILTERS.map((f) => (
            <Link key={f.key} href={qs({ status: f.key })} data-active={status === f.key ? "true" : "false"}>
              {f.label}
              {facets.counts[f.key] ? ` · ${facets.counts[f.key]}` : ""}
            </Link>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", padding: "14px 0 4px" }}>
          <Link href={qs({ department: "all" })} className={department === "all" ? "chip chip--ink" : "chip"}>
            Every department
          </Link>
          {facets.departments.map((dep) => (
            <Link key={dep} href={qs({ department: dep })} className={department === dep ? "chip chip--ink" : "chip"}>
              {dep}
            </Link>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <SectionHead n="02.1" title="Objects" aside={q ? `matching “${q}”` : "Accession order"} />
        <div className="rows">
          {objects.length === 0 && (
            <div className="row" style={{ gridTemplateColumns: "1fr" }}>
              <span className="small">Nothing in the catalogue matches that. Try clearing the filters.</span>
            </div>
          )}
          {objects.map((o, i) => (
            <Reveal key={o.id} delay={Math.min(i * 0.015, 0.3)}>
              <Link href={`/collection/${o.id}`} className="row row--object row--link">
                <Plate seed={o.seed} title={o.title} className="plate plate--thumb" />
                <div>
                  <span className="row__title">{o.title}</span>
                  <div className="row__meta">
                    {o.maker}, {o.year} · {o.ref}
                  </div>
                </div>
                <div className="c-dept">
                  <span className="small">{o.department}</span>
                  <div className="row__meta">{o.medium}</div>
                </div>
                <div className="c-status">
                  <Chip tone={objectTone(o.status)}>{OBJECT_STATUS_LABEL[o.status]}</Chip>
                </div>
                <div className="row__right c-value">
                  <span className="small mono">{money(o.value)}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
