import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight, Ban, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/format';

export default function EmailTable({ emails, sort, order, onSort, onCancel, page, pages, total, onPage, busyId }) {
  const sortIcon = (field) => sort !== field ? <ArrowUpDown size={13} /> : order === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
  return <>
    <div className="table-wrap"><table className="email-table">
      <thead><tr>
        <th><button className="th-sort" onClick={() => onSort('to')}>Recipient{sortIcon('to')}</button></th>
        <th><button className="th-sort" onClick={() => onSort('subject')}>Subject{sortIcon('subject')}</button></th>
        <th><button className="th-sort" onClick={() => onSort('status')}>Status{sortIcon('status')}</button></th>
        <th><button className="th-sort" onClick={() => onSort('scheduledAt')}>Scheduled for{sortIcon('scheduledAt')}</button></th>
        <th><span className="sr-only">Actions</span></th>
      </tr></thead>
      <tbody>{emails.map((email) => <tr key={email._id}>
        <td><Link to={`/emails/${email._id}`} className="recipient-link"><span className="recipient-avatar">{email.to[0]?.toUpperCase()}</span><span className="recipient-text"><strong>{email.to}</strong><small>{email.status === 'sent' ? `Sent ${formatDate(email.sentAt ?? email.updatedAt)}` : `Created ${formatDate(email.createdAt)}`}</small></span></Link></td>
        <td><Link to={`/emails/${email._id}`} className="subject-link">{email.subject || '(no subject)'}</Link></td>
        <td><StatusBadge status={email.status} /></td>
        <td><span className="date-cell">{formatDate(email.scheduledAt)}</span></td>
        <td className="row-actions"><Link className="icon-button" aria-label={`Open ${email.subject}`} to={`/emails/${email._id}`}><ArrowUpRight size={16} /></Link>{email.status === 'scheduled' && <button className="icon-button danger-icon" aria-label={`Cancel ${email.subject}`} disabled={busyId === email._id} onClick={() => onCancel(email)}><Ban size={16} /></button>}</td>
      </tr>)}</tbody>
    </table>
      {emails.length === 0 && <div className="table-empty"><Inbox size={24} /><span>No emails match this view.</span></div>}
    </div>
    {total > 0 && <div className="pagination"><span>Showing <strong>{(page - 1) * 10 + 1}–{Math.min(page * 10, total)}</strong> of <strong>{total}</strong></span><div><button className="icon-button" aria-label="Previous page" onClick={() => onPage(page - 1)} disabled={page <= 1}><ChevronLeft size={17} /></button><span className="page-number">{page} / {pages || 1}</span><button className="icon-button" aria-label="Next page" onClick={() => onPage(page + 1)} disabled={page >= pages}><ChevronRight size={17} /></button></div></div>}
  </>;
}
