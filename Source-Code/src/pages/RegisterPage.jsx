import { useEffect, useRef, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { saveSession } from "../utils/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function passwordScore(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Strong", "Very strong"];

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters long.";
  }
  const email = values.email.trim();
  if (!email) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_RE.test(email)) {
    errors.email = "Enter a valid email address (for example, name@example.com).";
  }
  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }
  return errors;
}

export default function RegisterPage({ onBack, onSuccess, onSwitchToLogin }) {
  const [values, setValues] = useState({ name: "", email: "", password: "", terms: false });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle");
  const submitTimerRef = useRef(null);

  useEffect(() => () => {
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
  }, []);

  function update(field, value) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field] || status === "error") {
      const nextErrors = validate(next);
      if (!next.terms && (errors.terms || status === "error")) {
        nextErrors.terms = "Please accept the terms to create an account.";
      }
      setErrors(nextErrors);
    }
  }

  function blur(field) {
    setTouched((t) => ({ ...t, [field]: true }));
    const nextErrors = validate(values);
    if (!values.terms && (errors.terms || status === "error")) {
      nextErrors.terms = "Please accept the terms to create an account.";
    }
    setErrors(nextErrors);
  }

  function submit(e) {
    e.preventDefault();
    const nextErrors = validate(values);
    if (!values.terms) nextErrors.terms = "Please accept the terms to create an account.";
    setErrors(nextErrors);
    setTouched({ name: true, email: true, password: true, terms: true });

    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      return;
    }

    setStatus("submitting");
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = setTimeout(() => {
      submitTimerRef.current = null;
      const session = saveSession(values.email, true, values.name);
      setStatus("success");
      onSuccess(session);
    }, 650);
  }

  const strength = values.password ? passwordScore(values.password) : 0;

  return (
    <section className="login-page register-page">
      <div className="container login-layout">
        <div className="login-info">
          <BrandLogo size={58} className="login-logo" />
          <p className="eyebrow">Get started</p>
          <h1>Create your CompareBuy account</h1>
          <p className="login-lead">
            Join CompareBuy to organize purchase comparisons, manage purchase history, and stay informed about consumer rights.
          </p>
          <ul className="login-benefits">
            <li>
              <span className="benefit-check" aria-hidden="true">✓</span>
              <span>Smart side-by-side price and warranty comparison.</span>
            </li>
            <li>
              <span className="benefit-check" aria-hidden="true">✓</span>
              <span>Personalized purchase records under your name.</span>
            </li>
            <li>
              <span className="benefit-check" aria-hidden="true">✓</span>
              <span>Plain-language consumer legal awareness resources.</span>
            </li>
          </ul>
        </div>

        <div className="card login-card">
          <div className="login-card-head">
            <h2>Create account</h2>
            <p>Fill in your details to get started.</p>
          </div>

          <form className="login-form" onSubmit={submit} noValidate>
            <div className={`form-group ${touched.name && errors.name ? "has-error" : ""}`}>
              <label htmlFor="reg-name">Full name</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="M4 21v-1a7 7 0 0 1 14 0v1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Full name"
                  value={values.name}
                  onChange={(e) => update("name", e.target.value)}
                  onBlur={() => blur("name")}
                  aria-invalid={Boolean(touched.name && errors.name)}
                  aria-describedby={touched.name && errors.name ? "reg-name-error" : undefined}
                  disabled={status === "submitting"}
                />
              </div>
              {touched.name && errors.name && (
                <p className="field-error" id="reg-name-error" role="alert">{errors.name}</p>
              )}
            </div>

            <div className={`form-group ${touched.email && errors.email ? "has-error" : ""}`}>
              <label htmlFor="reg-email">Email address</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  onBlur={() => blur("email")}
                  aria-invalid={Boolean(touched.email && errors.email)}
                  aria-describedby={touched.email && errors.email ? "reg-email-error" : undefined}
                  disabled={status === "submitting"}
                />
              </div>
              {touched.email && errors.email && (
                <p className="field-error" id="reg-email-error" role="alert">{errors.email}</p>
              )}
            </div>

            <div className={`form-group ${touched.password && errors.password ? "has-error" : ""}`}>
              <label htmlFor="reg-password">Password</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Create a password (8+ characters)"
                  value={values.password}
                  onChange={(e) => update("password", e.target.value)}
                  onBlur={() => blur("password")}
                  aria-invalid={Boolean(touched.password && errors.password)}
                  aria-describedby={touched.password && errors.password ? "reg-password-error" : "reg-password-strength"}
                  disabled={status === "submitting"}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {values.password && (
                <div className="pw-strength" id="reg-password-strength">
                  <div className="pw-strength-bars">
                    {[1, 2, 3, 4].map((seg) => (
                      <span key={seg} className={`pw-bar ${strength >= seg ? `s${strength}` : ""}`} />
                    ))}
                  </div>
                  <span className={`pw-label s${strength}`}>{STRENGTH_LABELS[strength]}</span>
                </div>
              )}

              {touched.password && errors.password ? (
                <p className="field-error" id="reg-password-error" role="alert">{errors.password}</p>
              ) : (
                !values.password && <p className="field-hint">At least 8 characters; use upper/lower case, numbers, and symbols for a stronger password.</p>
              )}
            </div>

            <div>
              <label className={`remember-row ${touched.terms && errors.terms ? "terms-error" : ""}`}>
                <input
                  type="checkbox"
                  checked={values.terms}
                  onChange={(e) => update("terms", e.target.checked)}
                />
                <span>I agree to use CompareBuy for personal, lawful consumer purchase research.</span>
              </label>
              {touched.terms && errors.terms && (
                <p className="field-error" role="alert">{errors.terms}</p>
              )}
            </div>

            {status === "error" && Object.keys(errors).length > 0 && (
              <div className="login-form-alert" role="alert">
                Please fix the highlighted fields and try again.
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={status === "submitting"}>
              {status === "submitting" ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="login-card-foot auth-foot-links">
            <button type="button" className="back-home-btn" onClick={onBack}>
              ← Back
            </button>
            <span className="auth-switch-prompt">
              Already have an account?{" "}
              <button type="button" className="auth-switch-link" onClick={onSwitchToLogin}>Sign in</button>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
