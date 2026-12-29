import { useEffect, useRef, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { saveSession } from "../utils/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values) {
  const errors = {};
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

export default function LoginPage({ onBack, onSuccess, onSwitchToRegister }) {
  const [values, setValues] = useState({ email: "", password: "", remember: true });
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
      setErrors(validate(next));
    }
  }

  function blur(field) {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(values));
  }

  function submit(e) {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched({ email: true, password: true });

    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      return;
    }

    setStatus("submitting");
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = setTimeout(() => {
      submitTimerRef.current = null;
      const session = saveSession(values.email, values.remember);
      setStatus("success");
      onSuccess(session);
    }, 650);
  }

  return (
    <section className="login-page">
      <div className="container login-layout">
        <div className="login-info">
          <BrandLogo size={58} className="login-logo" />
          <p className="eyebrow">Account access</p>
          <h1>Sign in to your CompareBuy account</h1>
          <p className="login-lead">
            Access your saved purchase comparisons, track purchase history, and keep your consumer rights information in one place.
          </p>
          <ul className="login-benefits">
            <li>
              <span className="benefit-check" aria-hidden="true">✓</span>
              <span>Keep purchase records organized and easy to review.</span>
            </li>
            <li>
              <span className="benefit-check" aria-hidden="true">✓</span>
              <span>Compare stores, prices, warranties, and return terms.</span>
            </li>
            <li>
              <span className="benefit-check" aria-hidden="true">✓</span>
              <span>Clear, practical consumer legal awareness guidance.</span>
            </li>
          </ul>
        </div>

        <div className="card login-card">
          <div className="login-card-head">
            <h2>Welcome back</h2>
            <p>Enter your email and password to continue.</p>
          </div>

          <form className="login-form" onSubmit={submit} noValidate>
            <div className={`form-group ${touched.email && errors.email ? "has-error" : ""}`}>
              <label htmlFor="login-email">Email address</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  onBlur={() => blur("email")}
                  aria-invalid={Boolean(touched.email && errors.email)}
                  aria-describedby={touched.email && errors.email ? "login-email-error" : undefined}
                  disabled={status === "submitting"}
                />
              </div>
              {touched.email && errors.email && (
                <p className="field-error" id="login-email-error" role="alert">{errors.email}</p>
              )}
            </div>

            <div className={`form-group ${touched.password && errors.password ? "has-error" : ""}`}>
              <label htmlFor="login-password">Password</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password (8+ characters)"
                  value={values.password}
                  onChange={(e) => update("password", e.target.value)}
                  onBlur={() => blur("password")}
                  aria-invalid={Boolean(touched.password && errors.password)}
                  aria-describedby={touched.password && errors.password ? "login-password-error" : "login-password-hint"}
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
              {touched.password && errors.password ? (
                <p className="field-error" id="login-password-error" role="alert">{errors.password}</p>
              ) : (
                <p className="field-hint" id="login-password-hint">Must be at least 8 characters.</p>
              )}
            </div>

            <label className="remember-row">
              <input
                type="checkbox"
                checked={values.remember}
                onChange={(e) => update("remember", e.target.checked)}
              />
              <span>Keep me signed in on this device</span>
            </label>

            {status === "error" && Object.keys(errors).length > 0 && (
              <div className="login-form-alert" role="alert">
                Please fix the highlighted fields and try again.
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={status === "submitting"}>
              {status === "submitting" ? "Signing in..." : "Sign in"}
            </button>

            <p className="login-demo-note">
              Demo mode: enter any valid email and a password of 8 or more characters.
            </p>
          </form>

          <div className="login-card-foot auth-foot-links">
            <button type="button" className="back-home-btn" onClick={onBack}>
              ← Back to home
            </button>
            <span className="auth-switch-prompt">
              New to CompareBuy?{" "}
              <button type="button" className="auth-switch-link" onClick={onSwitchToRegister}>Create account</button>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

