import { useEffect, useState } from 'react';
import { ArrowLeft, Ban, CalendarClock, CheckCircle2, Clock3, ExternalLink, Mail, RefreshCw, Send } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ErrorState, LoadingState } from '../components/PageState';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/format';

export default function EmailDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const load = () => { setLoading(true); api.get(`/emails/${id}`).then(({ data }) => setEmail(data.data.email)).catch((e) => setError(apiError(e))).finally(() => setLoading(false)); };
  useEffect(load, [id]);
  const cancel = async () => {
    setBusy(true);
    try { const { data } = await api.patch(`/emails/${id}/cancel`); setEmail(data.data.email); toast('Scheduled email cancelled'); }
    catch (e) { toast(apiError(e), 'error'); load(); }
    finally { setBusy(false); }
  };
  if (loading) return <LoadingState label="Opening email details…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!email) return null;
  const listPath = email.status === 'sent' ? '/sent' : email.status === 'failed' ? '/failed' : '/scheduled';
  const events = [{ title: 'Email created', date: email.createdAt, Icon: Mail, done: true }, { title: email.status === 'cancelled' ? 'Schedule cancelled' : 'Scheduled for delivery', date: email.status === 'cancelled' ? email.cancelledAt : email.scheduledAt, Icon: CalendarClock, done: true }, ...(email.sentAt ? [{ title: 'Email sent', date: email.sentAt, Icon: CheckCircle2, done: true }] : []), ...(email.failedAt ? [{ title: 'Delivery failed', date: email.failedAt, Icon: RefreshCw, done: true }] : [])];
  return <div className="detail-page"><div className="compose-breadcrumb"><Link to={listPath}><ArrowLeft size={15} />Back to {email.status === 'sent' ? 'sent' : email.status === 'failed' ? 'failed' : 'scheduled'}</Link><span>·</span><span>Email details</span></div><div className="detail-heading"><div><span className="eyebrow page-eyebrow"><Mail size={14} />MESSAGE DETAILS</span><h1>{email.subject}</h1><p>Created {formatDate(email.createdAt)}</p></div><div className="detail-actions"><StatusBadge status={email.status} />{email.status === 'scheduled' && <button className="button button-danger" disabled={busy} onClick={cancel}><Ban size={16} />Cancel schedule</button>}</div></div>
    <div className="detail-grid"><section className="detail-main"><div className="detail-card"><div className="detail-card-head"><span className="detail-avatar">{email.to[0]?.toUpperCase()}</span><div><small>TO</small><strong>{email.to}</strong></div></div><div className="detail-info-row"><span>Subject</span><strong>{email.subject}</strong></div><div className="detail-info-row"><span>{email.status === 'sent' ? 'Sent at' : 'Scheduled for'}</span><strong>{formatDate(email.status === 'sent' ? email.sentAt : email.scheduledAt)}</strong></div><div className="message-preview"><span className="panel-eyebrow">MESSAGE</span><div className="message-body">{email.bodyText}</div></div>{email.lastError && <div className="delivery-error"><strong>Last delivery error</strong><p>{email.lastError}</p><small>Attempts: {email.attempts}</small></div>}{email.previewUrl && <a className="preview-link" href={email.previewUrl} target="_blank" rel="noreferrer">View Ethereal preview <ExternalLink size={14} /></a>}</div></section><aside className="timeline-card"><div className="panel-eyebrow">DELIVERY TIMELINE</div><h2>Activity</h2><div className="timeline">{events.map(({ title, date, Icon }, index) => <div className="timeline-event" key={title}><span className="timeline-icon"><Icon size={15} /></span>{index < events.length - 1 && <span className="timeline-line" />}<span className="timeline-copy"><strong>{title}</strong><small>{formatDate(date)}</small></span></div>)}</div>{email.status === 'scheduled' && <div className="timeline-pending"><Clock3 size={15} />We’ll send this email at the scheduled time.</div>}</aside></div>
  </div>;
}
