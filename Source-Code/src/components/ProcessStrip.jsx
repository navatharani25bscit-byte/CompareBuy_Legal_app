export default function ProcessStrip() {
  const steps = [
    { num: "01", title: "Record", text: "Enter product details, seller offers, and real costs." },
    { num: "02", title: "Compare", text: "Review totals, warranty, returns, and value side by side." },
    { num: "03", title: "Decide", text: "Save the record and choose with clarity and lawful awareness." },
  ];

  return (
    <section className="process-section" aria-label="How CompareBuy works">
      <div className="container process-inner">
        <div className="process-intro">
          <p className="eyebrow eyebrow-light">How it works</p>
          <h2>From confusion to a clear decision.</h2>
          <p>Three simple steps turn scattered purchase details into evidence you can trust.</p>
        </div>
        <div className="process-steps">
          {steps.map((step) => (
            <div className="process-step" key={step.num}>
              <span className="process-num">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
