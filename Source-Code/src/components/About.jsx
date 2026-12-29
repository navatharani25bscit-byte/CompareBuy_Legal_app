export default function About() {
  return (
    <section className="section page-block" id="about">
      <div className="container about-layout">
        <div className="section-head">
          <div>
            <p className="eyebrow">About CompareBuy</p>
            <h2>Clear tools for everyday consumer decisions.</h2>
            <p className="section-lead">CompareBuy is a consumer technology platform designed to make purchase decisions transparent. We help people record the facts, compare real costs, and understand lawful next steps before they buy.</p>
          </div>
        </div>

        <div className="about-grid">
          <article className="card about-card">
            <h3>Our purpose</h3>
            <p>Buying decisions can be confusing when prices, fees, and policies are scattered. CompareBuy brings the details into one clear record so you can choose with confidence.</p>
          </article>
          <article className="card about-card">
            <h3>What we value</h3>
            <p>Clarity, fairness, and practical awareness. We focus on honest comparisons and plain-language guidance that respects your time and your rights as a consumer.</p>
          </article>
          <article className="card about-card">
            <h3>How it helps</h3>
            <p>From side-by-side totals to saved records and a purchase checklist, CompareBuy supports better-informed choices without pressure or hidden agendas.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
