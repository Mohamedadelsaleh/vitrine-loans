export default function Loading() {
  return (
    <div className="shell">
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="between">
          <div className="skeleton" style={{ height: 11, width: 160 }} />
          <div className="skeleton" style={{ height: 11, width: 110 }} />
        </div>
        <div className="rule rule--ink" style={{ marginTop: 10 }} />
        <div className="split" style={{ paddingTop: 26, paddingBottom: 30 }}>
          <div className="skeleton" style={{ height: 64, width: "78%" }} />
          <div className="stack stack--10" style={{ paddingTop: 10 }}>
            <div className="skeleton" style={{ height: 12, width: "100%" }} />
            <div className="skeleton" style={{ height: 12, width: "86%" }} />
            <div className="skeleton" style={{ height: 12, width: "62%" }} />
          </div>
        </div>
        <div className="stats">
          {[0, 1, 2, 3].map((i) => (
            <div className="stat-cell" key={i}>
              <div className="skeleton" style={{ height: 10, width: 90, marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 40, width: 74 }} />
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="skeleton" style={{ height: 14, width: 180, marginBottom: 18 }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 180px 120px", gap: 18, padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
            <div className="skeleton" style={{ height: 13, width: `${70 - i * 6}%` }} />
            <div className="skeleton" style={{ height: 13, width: "70%" }} />
            <div className="skeleton" style={{ height: 13, width: 60 }} />
          </div>
        ))}
      </section>
    </div>
  );
}
