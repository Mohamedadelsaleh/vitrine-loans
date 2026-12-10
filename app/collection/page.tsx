import Link from "next/link";
import { listObjects, objectFacets } from "@/lib/data";
import { money } from "@/lib/format";
import { OBJECT_STATUS_LABEL, objectTone } from "@/lib/types";
import { Chip } from "@/components/ui";
import { Plate } from "@/components/plate";
import { Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "Everything" },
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

  const shelves = new Map<string, typeof objects>();
  for (const o of objects) {
    const list = shelves.get(o.department) ?? [];
    list.push(o);
    shelves.set(o.department, list);
  }
  const qs = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ status, q, department, ...patch });
    [...p.entries()].forEach(([k, v]) => {
      if (!v || v === "all") p.delete(k);
    });
    const s = p.toString();
    return s ? `/collection?${s}` : "/collection";
  };

  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(24px,4vw,44px)" }}>
        <Rise>
          <div className="lede">
            <div>
              <span className="label">The collection</span>
              <h1 className="title" style={{ marginTop: 12 }}>
                Twenty-four objects,
                <br />
                shelf by shelf.
              </h1>
            </div>
            <div>
              <p className="body">
                The catalogue is arranged the way the store rooms are: by department, each shelf read left to
                right. Open an object to see its record, its condition ladder and everywhere it has travelled.
              </p>
              <form action="/collection" method="get" style={{ marginTop: 18, display: "grid", gap: 6, maxWidth: 420 }}>
                <label className="label" htmlFor="q">Find an object</label>
                <input
                  id="q"
                  name="q"
                  defaultValue={q}
                  placeholder="ikat, Said, VIT.1958"
                  style={{ background: "transparent", border: 0, borderBottom: "1px solid var(--ink)", padding: "8px 0", fontSize: 16, color: "var(--ink)" }}
                />
                <input type="hidden" name="status" value={status} />
                {department !== "all" && <input type="hidden" name="department" value={department} />}
              </form>
            </div>
          </div>
        </Rise>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "26px 0 6px" }}>
          {FILTERS.map((f) => (
            <Link key={f.key} href={qs({ status: f.key })} className={status === f.key ? "chip chip--ink" : "chip"}>
              {f.label}
              {facets.counts[f.key] ? ` ${facets.counts[f.key]}` : ""}
            </Link>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingBottom: 6 }}>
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

      {objects.length === 0 && (
        <p className="body" style={{ padding: "20px 0 40px" }}>
          Nothing on these shelves matches. Clear the filters to see the whole collection.
        </p>
      )}

      {[...shelves.entries()].map(([dept, list], si) => (
        <section className="shelfblock" key={dept}>
          <div className="shelfhead">
            <h3>{dept}</h3>
            <span className="label">{list.length} objects · shelf {String(si + 1).padStart(2, "0")}</span>
          </div>
          <div className="rail">
            {list.map((o, i) => (
              <Rise key={o.id} delay={Math.min(i * 0.03, 0.2)} className="spec">
                <Link href={`/collection/${o.id}`} style={{ display: "block" }}>
                  <div style={{ position: "relative" }}>
                    <Plate seed={o.seed} title={o.title} />
                    <span className="spec__tag">{OBJECT_STATUS_LABEL[o.status]}</span>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <span className="spec__name" style={{ display: "block" }}>{o.title}</span>
                    <span className="spec__meta" style={{ display: "block", marginTop: 4 }}>
                      {o.maker}, {o.year}
                    </span>
                    <span className="spec__val mono" style={{ display: "block", marginTop: 6 }}>{money(o.value)}</span>
                  </div>
                </Link>
              </Rise>
            ))}
          </div>
          {list.length > 1 && (
            <p className="railnote">
              Swipe the shelf · {list.length} objects, {list.length - 1} more this way
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
