import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarClock, CheckCircle2, CircleAlert, Clock3, Mail, Plus, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ErrorState, LoadingState } from '../components/PageState';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/format';

const cards = [
  { key: 'total', label: 'Total emails', Icon: Mail, tone: 'violet', note: 'All time' },
  { key: 'scheduled', label: 'Scheduled', Icon: CalendarClock, tone: 'blue', note: 'Waiting to send' },
  { key: 'sent', label: 'Sent', Icon: CheckCircle2, tone: 'green', note: 'Delivered' },
  { key: 'failed', label: 'Failed', Icon: CircleAlert, tone: 'amber', note: 'Need attention' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); api.get('/dashboard/stats').then((response) => setData(response.data.data)).catch((e) => setError(apiError(e))).finally(() => setLoading(false)); };
  useEffect(load, []);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return <div className="dashboard-page"><div className="welcome-row"><div><span className="eyebrow light-eyebrow"><Sparkles size={14} /> YOUR WORKSPACE</span><h1>{greeting}, {user?.name?.split(' ')[0]} <span className="wave">✦</span></h1><p>Here’s what’s happening in your outbox today.</p></div><button className="button button-primary" onClick={() => navigate('/compose')}><Plus size={17} />Compose an email</button></div>
    {loading ? <LoadingState label="Gathering your email activity…" /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <section className="stats-grid">{cards.map(({ key, label, Icon, tone, note }) => <div className="stat-card" key={key}><div className="stat-top"><span className={`stat-icon stat-${tone}`}><Icon size={18} /></span><span className="stat-note">{note}</span></div><strong className="stat-value">{data.stats[key]}</strong><span className="stat-label">{label}</span><span className="stat-decoration" /></div>)}</section>
      <section className="dashboard-columns"><div className="panel activity-panel"><div className="panel-head"><div><span className="panel-eyebrow">THE LATEST</span><h2>Recent activity</h2></div><Link className="panel-link" to="/scheduled">View all emails <ArrowRight size={15} /></Link></div>
        {data.recent.length === 0 ? <div className="dashboard-empty"><span className="dashboard-empty-icon"><Mail size={21} /></span><strong>It’s quiet in here</strong><p>Your recent emails will show up here.</p><button className="button button-secondary button-small" onClick={() => navigate('/compose')}><Plus size={15} />Schedule your first email</button></div> : <div className="activity-list">{data.recent.map((email) => <Link className="activity-row" to={`/emails/${email._id}`} key={email._id}><span className={`activity-icon activity-${email.status}`}><Clock3 size={17} /></span><span className="activity-copy"><strong>{email.subject}</strong><small>To {email.to} · {formatDate(email.updatedAt)}</small></span><StatusBadge status={email.status} /><ArrowUpRight className="activity-arrow" size={15} /></Link>)}</div>}
      </div><aside className="side-panel"><div className="send-card"><div className="send-card-art"><span className="art-circle art-circle-one"/><span className="art-circle art-circle-two"/><span className="send-art-icon"><CalendarClock size={22} /></span><span className="art-plane">✦</span></div><div className="send-card-copy"><span className="panel-eyebrow">PLAN AHEAD</span><h3>A good email,<br />at just the right time.</h3><p>Schedule your next message now. We’ll deliver it while you focus on what’s next.</p><button className="button button-dark" onClick={() => navigate('/compose')}>Compose email <ArrowRight size={15} /></button></div></div><div className="side-quote"><span className="quote-mark">“</span><p>Great timing turns a good message into a memorable one.</p><span>— THE OUTBOX WAY</span></div></aside></section>
    </>}
  </div>;
}
