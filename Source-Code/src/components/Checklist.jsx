import { useState } from "react";
import { checklist } from "../utils/guidance";

export default function Checklist() {
  const [done, setDone] = useState({});
  const toggle = (item) => setDone((d) => ({ ...d, [item]: !d[item] }));
  const completed = checklist.filter((i) => done[i]).length;
  const pct = Math.round((completed / checklist.length) * 100);

  return (
    <section className="section" id="checklist">
      <div className="container checklist-layout">
        <div className="section-head">
          <div>
            <p className="eyebrow">Before you decide</p>
            <h2>A simple purchase checklist</h2>
            <p className="section-lead">Use this checklist to confirm you have the facts and records you need. A clear record supports a clear decision.</p>
          </div>
        </div>

        <div className="card checklist-card">
          <div className="checklist-progress">
            <div className="progress-label">
              <span>{completed} of {checklist.length} complete</span>
              <span className="progress-pct">{pct}%</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
          </div>
          <ul className="checklist-items">
            {checklist.map((item) => (
              <li key={item}>
                <label className={`checklist-item ${done[item] ? "is-done" : ""}`}>
                  <input type="checkbox" checked={!!done[item]} onChange={() => toggle(item)} />
                  <span className="checkbox-ui" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="12" height="12" fill="none"><path d="m3 8 3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  <span className="checklist-text">{item}</span>
                </label>
              </li>
            ))}
          </ul>
          {pct === 100 && <div className="checklist-done">All set. You have a solid record to support your decision.</div>}
        </div>
      </div>
    </section>
  );
}

