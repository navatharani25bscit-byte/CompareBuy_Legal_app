import HeroIllustration from "./HeroIllustration";
import SearchBar from "./SearchBar";
import { navigateTo } from "../utils/navigation";

export default function Hero({ onNavigate, onAddPurchase, records, onSearchSelect }) {
  const go = (id) => (onNavigate ? onNavigate(id) : navigateTo(id));

  return (
    <section className="hero">
      <div className="hero-glow hero-glow-a" aria-hidden="true" />
      <div className="hero-glow hero-glow-b" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Professional consumer technology platform</p>
          <h1>
            Compare Smart.{" "}
            <span className="accent">Shop Better.</span>{" "}
            <span className="rights-accent">Your Rights.</span>
          </h1>
          <p className="hero-lead">
            Compare prices, fees, and policies side by side, keep clear purchase records,
            and understand your consumer rights before you spend.
          </p>

          <SearchBar records={records} onSelectResult={onSearchSelect} />

          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => go("compare")}>Compare Prices</button>
            <button className="btn btn-secondary" onClick={onAddPurchase}>Add Purchase</button>
            <button className="btn btn-outline-teal" onClick={() => go("awareness")}>Explore Legal Rights</button>
          </div>
          <div className="hero-trust">
            <span className="trust-item"><span className="dot" />Private local records</span>
            <span className="trust-item"><span className="dot" />Transparent total cost</span>
            <span className="trust-item"><span className="dot" />Guidance, not pressure</span>
          </div>
        </div>

        <div className="hero-panel hero-illustration-wrap">
          <HeroIllustration className="hero-illustration" />
        </div>
      </div>
    </section>
  );
}
