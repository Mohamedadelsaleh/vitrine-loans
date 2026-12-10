import Link from "next/link";
import { listExhibitions } from "@/lib/data";
import { dayShort, relDays } from "@/lib/format";
import { RibbonBar, Rise } from "@/components/motion";

export const dynamic = "force-dynamic";

export default async function ExhibitionsPage() {
  const rows = await listExhibitions();
  const now = Date.now();
  const min = Math.min(...rows.map((r) => new Date(r.exhibition.opensAt).getTime()), now);
  const max = Math.max(...rows.map((r) => new Date(r.exhibition.closesAt).getTime()), now);
  const span = Math.max(max - min, 86400000);
  const pos = (t: number) => ((t - min) / span) * 100;

  const months: { label: string; left: number }[] = [];
  const d = new Date(min);
  d.setDate(1);
  while (d.getTime() <= max) {
    months.push({ label: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(d), left: pos(d.getTime()) });
    d.setMonth(d.getMonth() + 1);
  }
  const nowLeft = pos(now);

  const live = rows.filter((r) => new Date(r.exhibition.opensAt) <= new Date(now) && new Date(r.exhibition.closesAt) >= new Date(now));
  const ahead = rows.filter((r) => new Date(r.exhibition.opensAt) > new Date(now));

  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: "clamp(24px,4vw,44px)" }}>
        <Rise>
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: "clamp(20px,4vw,60px)", alignItems: "end" }}>
            <div>
              <span className="label">Exhibitions</span>
              <h1 className="title" style={{ marginTop: 12 }}>
                Five shows,
                <br />
                one ribbon.
              </h1>
            </div>
            <div>
              <p className="body">
                The programme read as a single ribbon: each show a band across the months it runs. {live.length} are
                open today, {ahead.length} still to come. Bands fill as objects are confirmed.
              </p>
            </div>
          </div>
        </Rise>

        <div className="ribbon" style={{ marginTop: 30 }}>
          <div className="ribbon__row">
            <span className="label">Show · venue</span>
            <div style={{ position: "relative", height: 12 }}>
              {months.map((m) => (
                <span key={m.label + m.left} style={{ position: "absolute", left: `${m.left}%`, fontSize: 9, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--ink-3)" }}>
                  {m.label}
                </span>
              ))}
            </div>
            <span className="label" style={{ textAlign: "right" }}>Objects</span>
          </div>

          {rows.map((r, i) => {
            const start = new Date(r.exhibition.opensAt).getTime();
            const end = new Date(r.exhibition.closesAt).getTime();
            const state = end < now ? "past" : start > now ? "future" : "live";
            return (
              <Rise key={r.exhibition.id} delay={Math.min(i * 0.05, 0.3)}>
                <div className="ribbon__row">
                  <div className="ribbon__name">
                    {r.exhibition.title}
                    <span className="small" style={{ display: "block", fontFamily: "var(--text)", fontSize: 11 }}>
                      {r.exhibition.venue} · {r.partnerName}
                    </span>
                  </div>
                  <div className="ribbon__track">
                    <RibbonBar left={pos(start)} width={pos(end) - pos(start)} state={state} delay={Math.min(i * 0.06, 0.35)} />
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="mono" style={{ fontSize: 13 }}>{r.objects}/{r.exhibition.targetObjects || "—"}</span>
                    <span className="small" style={{ display: "block", fontSize: 10 }}>{r.out} out</span>
                  </div>
                </div>
              </Rise>
            );
          })}
          <div style={{ position: "absolute", top: 30, bottom: 8, left: 0, right: 0, pointerEvents: "none" }}>
            <span style={{ position: "absolute", left: `${nowLeft}%`, top: 0, bottom: 0, width: 1, background: "var(--ink)", opacity: 0.35 }} />
          </div>
        </div>

        <div style={{ display: "grid", gap: 0, marginTop: 26 }}>
          {rows.map((r) => {
            const start = new Date(r.exhibition.opensAt).getTime();
            const end = new Date(r.exhibition.closesAt).getTime();
            const state = end < now ? "Closed" : start > now ? "Opens" : "Open";
            return (
              <div key={r.exhibition.id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 16, alignItems: "baseline", padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
                <span className="small">
                  <b style={{ fontWeight: 600, color: "var(--ink)" }}>{r.exhibition.title}</b> · {r.exhibition.venue}
                </span>
                <span className="small mono">{dayShort(r.exhibition.opensAt)} — {dayShort(r.exhibition.closesAt)}</span>
                <span className="label">{state === "Open" ? `Closes ${relDays(r.exhibition.closesAt)}` : state === "Opens" ? `Opens ${relDays(r.exhibition.opensAt)}` : "Closed"}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
