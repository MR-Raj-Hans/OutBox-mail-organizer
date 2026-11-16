import { useRef, useState } from 'react';
import { ArrowLeft, Bold, CalendarClock, Italic, Link2, List, ListOrdered, LoaderCircle, Send, Underline } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useToast } from '../context/ToastContext';

const timezone = 'Asia/Kolkata';
const INDIA_OFFSET_MS = 330 * 60 * 1000;
const localMin = () => new Date(Date.now() + 60000 + INDIA_OFFSET_MS).toISOString().slice(0, 16);

export default function ComposePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const editor = useRef(null);
  const [values, setValues] = useState({ to: '', subject: '', scheduledAt: localMin() });
  const [bodyHtml, setBodyHtml] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const command = (name, value) => { editor.current?.focus(); document.execCommand(name, false, value); setBodyHtml(editor.current?.innerHTML ?? ''); };
  const addLink = () => { const href = window.prompt('Enter a link URL'); if (href) command('createLink', href); };
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const scheduledAt = new Date(`${values.scheduledAt}:00+05:30`);
      if (scheduledAt.getTime() <= Date.now()) throw new Error('Choose a future date and time.');
      const { data } = await api.post('/emails', { ...values, scheduledAt: scheduledAt.toISOString(), bodyHtml });
      toast('Your email is scheduled'); navigate(`/emails/${data.data.email._id}`);
    } catch (e) { setError(apiError(e)); }
    finally { setBusy(false); }
  };
  return <div className="compose-page"><div className="compose-breadcrumb"><Link to="/scheduled"><ArrowLeft size={15} />Back to scheduled</Link><span>·</span><span>New email</span></div><div className="compose-heading"><div><span className="eyebrow page-eyebrow"><Send size={14} />NEW MESSAGE</span><h1>Compose an email</h1><p>Write it now. Let Outbox take care of the timing.</p></div><span className="draft-indicator"><span />Draft</span></div>
    <form className="compose-card" onSubmit={submit}><div className="compose-meta"><label className="compose-field"><span>To</span><input type="email" placeholder="recipient@example.com" value={values.to} onChange={(e) => setValues({ ...values, to: e.target.value })} required /></label><label className="compose-field"><span>Subject</span><input type="text" placeholder="A subject that gets to the point" maxLength="200" value={values.subject} onChange={(e) => setValues({ ...values, subject: e.target.value })} required /></label></div>
      <div className="editor-section"><div className="editor-heading"><span>Message</span><small>A clear note goes a long way</small></div><div className="editor-toolbar" role="toolbar" aria-label="Email formatting" onMouseDown={(event) => event.preventDefault()}><button type="button" aria-label="Bold" onClick={() => command('bold')}><Bold size={16} /></button><button type="button" aria-label="Italic" onClick={() => command('italic')}><Italic size={16} /></button><button type="button" aria-label="Underline" onClick={() => command('underline')}><Underline size={16} /></button><span className="toolbar-divider" /><button type="button" aria-label="Bulleted list" onClick={() => command('insertUnorderedList')}><List size={17} /></button><button type="button" aria-label="Numbered list" onClick={() => command('insertOrderedList')}><ListOrdered size={17} /></button><span className="toolbar-divider" /><button type="button" aria-label="Add link" onClick={addLink}><Link2 size={16} /></button></div><div ref={editor} className="rich-editor" contentEditable suppressContentEditableWarning data-placeholder="Write your message…" onInput={(e) => setBodyHtml(e.currentTarget.innerHTML)} onBlur={(e) => setBodyHtml(e.currentTarget.innerHTML)} role="textbox" aria-label="Email message" aria-multiline="true"><p></p></div><div className="editor-foot"><span>Keep it kind. Keep it clear.</span><span>{bodyHtml.replace(/<[^>]*>/g, '').length} characters</span></div></div>
      <div className="schedule-section"><div className="schedule-section-title"><span className="schedule-section-icon"><CalendarClock size={18} /></span><span><strong>When should we send it?</strong><small>We’ll deliver at this local time.</small></span></div><div className="schedule-fields"><label className="schedule-field"><span>Date & time</span><input type="datetime-local" min={localMin()} value={values.scheduledAt} onChange={(e) => setValues({ ...values, scheduledAt: e.target.value })} required /><small>Timezone: {timezone}</small></label><div className="schedule-note"><CalendarClock size={17} /><span>Scheduled emails are saved and automatically restored if the app restarts.</span></div></div></div>
      {error && <div className="form-error compose-error" role="alert">{error}</div>}<div className="compose-footer"><button type="button" className="button button-secondary" onClick={() => navigate(-1)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <><CalendarClock size={17} />Schedule email</>}</button></div>
    </form><p className="compose-footnote"><span>✦</span> Your message will be sent in the timezone shown above. The recipient will see their usual local delivery time.</p>
  </div>;
}
