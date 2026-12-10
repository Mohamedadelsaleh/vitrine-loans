export default function Loading() {
  return (
    <div className="wrap">
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="sk" style={{ height: 12, width: 120, marginBottom: 22 }} />
        <div className="sk" style={{ height: 58, width: "70%", marginBottom: 12 }} />
        <div className="sk" style={{ height: 58, width: "45%", marginBottom: 30 }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 20 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <div className="sk" style={{ aspectRatio: "4/5", marginBottom: 10 }} />
              <div className="sk" style={{ height: 12, width: "80%", marginBottom: 6 }} />
              <div className="sk" style={{ height: 10, width: "55%" }} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
