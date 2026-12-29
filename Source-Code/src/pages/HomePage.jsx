import Hero from "../components/Hero";
import QuickActions from "../components/QuickActions";
import FeatureHighlights from "../components/FeatureHighlights";
import ProcessStrip from "../components/ProcessStrip";
import Dashboard from "../components/Dashboard";
import ComparisonTool from "../components/ComparisonTool";
import PurchaseForm from "../components/PurchaseForm";
import PurchaseHistory from "../components/PurchaseHistory";
import Awareness from "../components/Awareness";
import Checklist from "../components/Checklist";
import About from "../components/About";

export default function HomePage({ records, selectedRecord, prefill, formKey, onSearchSelect, onSave, onDelete, onEdit, onNavigate, onOpenRecord, onAddPurchase, onOpenComplaint }) {
  return (
    <main>
      <div id="home">
        <Hero onNavigate={onNavigate} onAddPurchase={onAddPurchase} records={records} onSearchSelect={onSearchSelect} />
      </div>
      <QuickActions
        onCompare={() => onNavigate("compare")}
        onAddPurchase={onAddPurchase}
        onExploreRights={() => onNavigate("awareness")}
      />
      <FeatureHighlights onNavigate={onNavigate} onAddPurchase={onAddPurchase} onOpenComplaint={onOpenComplaint} />
      <ProcessStrip />
      <Dashboard records={records} onOpenCompare={() => onNavigate("compare")} onOpenHistory={() => onNavigate("history")} onOpenRecord={onOpenRecord} onAddPurchase={onAddPurchase} onEdit={onEdit} onDelete={onDelete} />
      <ComparisonTool key={formKey} records={records} selectedRecord={selectedRecord} prefill={prefill} onSave={onSave} onDelete={onDelete} />
      <section className="section page-block purchase-form-section" id="purchase-form">
        <div className="container">
          <div className="section-head row-between">
            <div>
              <p className="eyebrow">Purchase form</p>
              <h2>Record a new purchase</h2>
              <p className="section-lead">Enter what you bought, where you bought it, and the quantity and price. Records are saved locally and appear in your dashboard and history.</p>
            </div>
          </div>
          <div className="card purchase-form-card">
            <PurchaseForm idPrefix="inline-pf" submitLabel="Save Purchase" onSave={onSave} />
          </div>
        </div>
      </section>
      <PurchaseHistory records={records} onOpen={onOpenRecord} onEdit={onEdit} onDelete={onDelete} onNavigate={onNavigate} />
      <Awareness onOpenComplaint={onOpenComplaint} />
      <Checklist />
      <About />
    </main>
  );
}




