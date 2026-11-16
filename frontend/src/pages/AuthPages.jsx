import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarClock, Check, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, Send } from 'lucide-react';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

function AuthFrame({ children, mode }) {
  return <div className="auth-page"><aside className="auth-aside"><Link className="brand-lockup auth-brand" to="/login"><span className="brand-mark">o<span>.</span></span><span className="brand-name">outbox<span>labs</span></span></Link><div className="auth-story"><span className="eyebrow"><span className="eyebrow-dot" />A LITTLE MORE INTENTIONAL</span><h1>Good things<br />happen <em>on time.</em></h1><p>Make space for the work that matters. Plan your messages, then let Outbox handle the follow-through.</p><div className="story-card"><div className="story-card-head"><span className="story-icon"><Send size={16} /></span><span className="story-dot"></span><span className="story-when">DELIVERY PREVIEW</span></div><strong>Product launch is almost here ✨</strong><span className="story-email">To: jordan@studio.co</span><div className="story-card-foot"><CalendarClock size={14} />Tomorrow, 9:30 AM <span className="story-check"><Check size={12} /></span></div></div><div className="auth-aside-footer">© 2026 Outbox Labs <span>Thoughtful timing, by design.</span></div></div></aside><main className="auth-main"><div className="auth-panel"><div className="auth-mobile-brand"><span className="brand-mark">o<span>.</span></span><span className="brand-name">outbox<span>labs</span></span></div>{children}<div className="auth-secure"><LockKeyhole size={13} />Your data is encrypted and secure</div></div><span className="auth-help">Need help? <a href="mailto:support@outboxlabs.test">Contact support <ArrowUpRight size={13} /></a></span></main></div>;
}

export function LoginPage() {
  const { user, acceptSession } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: 'rajh4420@gmail.com', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const { data } = await api.post('/auth/login', values); acceptSession(data.data); navigate('/', { replace: true }); }
    catch (e) { setError(apiError(e)); }
    finally { setBusy(false); }
  };
  return <AuthFrame mode="login"><span className="auth-kicker">WELCOME BACK</span><h2>Sign in to your space</h2><p className="auth-subtitle">Your next thoughtfully timed email awaits.</p>
    <form className="auth-form" onSubmit={submit}><label htmlFor="login-email">Email address</label><div className="input-icon-wrap"><Mail size={17} /><input id="login-email" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} required /></div>
      <div className="label-row"><label htmlFor="login-password">Password</label><a className="text-link quiet-link" href="mailto:support@outboxlabs.test?subject=Password%20reset">Forgot password?</a></div><div className="input-icon-wrap"><LockKeyhole size={17} /><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} required /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((show) => !show)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
      {error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <>Sign in <ArrowRight size={17} /></>}</button></form>
    <div className="auth-switch">New to Outbox? <Link to="/register">Create an account</Link></div>
    <div className="auth-benefit"><span className="benefit-icon"><CalendarClock size={17} /></span><span><strong>Stay a step ahead</strong><small>Schedule follow-ups when inspiration strikes.</small></span></div>
  </AuthFrame>;
}

export function RegisterPage() {
  const { user, acceptSession } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: 'Raj Hans', email: 'rajh4420@gmail.com', location: 'Bengaluru, Karnataka, India', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const { data } = await api.post('/auth/register', values); acceptSession(data.data); navigate('/', { replace: true }); }
    catch (e) { setError(apiError(e)); }
    finally { setBusy(false); }
  };
  return <AuthFrame mode="register"><span className="auth-kicker">YOUR OUTBOX STARTS HERE</span><h2>A calmer way to send</h2><p className="auth-subtitle">Create your Outbox workspace. This does not connect to or import a Gmail inbox.</p>
    <form className="auth-form" onSubmit={submit}><label htmlFor="register-name">Your name</label><div className="input-icon-wrap"><input className="no-icon-input" id="register-name" autoComplete="name" placeholder="Alex Morgan" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} minLength="2" required /></div>
      <label htmlFor="register-email">Email address</label><div className="input-icon-wrap"><Mail size={17} /><input id="register-email" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} required /></div>
      <label htmlFor="register-location">City, state and country</label><div className="input-icon-wrap"><input className="no-icon-input" id="register-location" autoComplete="address-level2" placeholder="Bengaluru, Karnataka, India" value={values.location} onChange={(e) => setValues({ ...values, location: e.target.value })} maxLength="120" /></div>
      <label htmlFor="register-password">Password</label><div className="input-icon-wrap"><LockKeyhole size={17} /><input id="register-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} minLength="8" required /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((show) => !show)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
      {error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <>Create account <ArrowRight size={17} /></>}</button></form>
    <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div><div className="auth-benefit"><span className="benefit-icon"><Check size={17} /></span><span><strong>Thoughtful timing, always</strong><small>Your scheduled emails survive restarts and keep their place.</small></span></div>
  </AuthFrame>;
}
