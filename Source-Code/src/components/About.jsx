import BrandLogo from "./BrandLogo";

export default function About() {
  return (
    <section className="section page-block" id="about">
      <div className="container about-layout">
        <div className="section-head">
          <div>
            <BrandLogo size={56} className="about-logo" />
            <p className="eyebrow">About CompareBuy</p>
            <h2>Clear tools for everyday consumer decisions.</h2>
            <p className="section-lead">CompareBuy is a consumer technology platform designed to make purchase decisions transparent. We help people record the facts, compare real costs, and understand lawful next steps before they buy.</p>
          </div>
        </div>

        <div className="about-grid">
          <article className="card about-card">
            <h3>The problem</h3>
            <p>Lack of accessible awareness about consumer purchase comparison records may lead to confusion or poor decisions — especially when prices, fees, and policies are scattered.</p>
          </article>
          <article className="card about-card">
            <h3>Our solution</h3>
            <p>This solution offers clear educational content that helps users understand the issue and possible lawful next steps, in Simple English and सरल हिन्दी.</p>
          </article>
          <article className="card about-card">
            <h3>How it helps</h3>
            <p>From side-by-side totals and saved comparison records to rights guidance and complaint draft templates, CompareBuy supports better-informed, lawful choices.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
