import { useEffect, useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpRight, CalendarClock, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { EmptyState, ErrorState, LoadingState } from '../components/PageState';
import EmailTable from '../components/EmailTable';

const views = {
  scheduled: { title: 'Scheduled emails', eyebrow: 'YOUR OUTBOX', description: 'Messages lined up for the right moment.', icon: CalendarClock, filter: 'scheduled', empty: 'Nothing scheduled yet', emptyHint: 'When you schedule an email, it will be waiting here.' },
  sent: { title: 'Sent emails', eyebrow: 'DELIVERY HISTORY', description: 'A record of every message that made it out.', icon: ArrowUpRight, filter: 'sent', empty: 'No emails sent yet', emptyHint: 'Emails appear here after their scheduled delivery.' },
  failed: { title: 'Failed emails', eyebrow: 'NEEDS ATTENTION', description: 'We couldn’t deliver these messages after retries.', icon: SlidersHorizontal, filter: 'failed', empty: 'Nothing needs attention', emptyHint: 'Emails that exhaust their retries will show up here.' },
};

export default function EmailListPage({ type }) {
  const view = views[type];
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const toast = useToast();
  const page = Number(searchParams.get('page') ?? 1);
  const sort = searchParams.get('sort') ?? 'createdAt';
  const order = searchParams.get('order') ?? 'desc';
  const search = searchParams.get('search') ?? '';
  const query = useMemo(() => ({ page, limit: 10, status: view.filter, sort, order, ...(search ? { search } : {}) }), [page, sort, order, search, view.filter]);
  const load = () => { setLoading(true); setError(''); api.get('/emails', { params: query }).then(({ data }) => setPayload(data.data)).catch((e) => setError(apiError(e))).finally(() => setLoading(false)); };
  useEffect(load, [query]);
  const updateParams = (patch) => { const next = new URLSearchParams(searchParams); Object.entries(patch).forEach(([key, value]) => value ? next.set(key, String(value)) : next.delete(key)); setSearchParams(next); };
  const submitSearch = (event) => { event.preventDefault(); updateParams({ search: searchInput.trim(), page: '' }); };
  const changeSort = (field) => updateParams({ sort: field, order: sort === field && order === 'desc' ? 'asc' : 'desc', page: '' });
  const cancel = async (email) => {
    setBusyId(email._id);
    try { await api.patch(`/emails/${email._id}/cancel`); toast('Scheduled email cancelled'); load(); }
    catch (e) { toast(apiError(e), 'error'); }
    finally { setBusyId(''); }
  };
  const Icon = view.icon;
  return <div className="list-page"><div className="page-heading-row"><div><span className="eyebrow page-eyebrow"><Icon size={14} />{view.eyebrow}</span><h1>{view.title}</h1><p>{view.description}</p></div><Link className="button button-primary" to="/compose"><Plus size={17} />Compose email</Link></div>
    <section className="list-panel"><div className="list-toolbar"><div className="list-toolbar-label"><strong>{view.title}</strong>{payload && <span>{payload.pagination.total} total</span>}</div><div className="list-tools"><form className="search-form" onSubmit={submitSearch}><Search size={16} /><input aria-label="Search emails" placeholder="Search by recipient or subject" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} /><button type="submit" className="search-submit">Search</button></form><button className={`filter-button ${sort !== 'createdAt' ? 'filter-active' : ''}`} onClick={() => changeSort(sort === 'createdAt' ? 'scheduledAt' : 'createdAt')}><ArrowDownWideNarrow size={16} /><span>Sort</span></button></div></div>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : payload?.items.length ? <EmailTable emails={payload.items} sort={sort} order={order} onSort={changeSort} onCancel={cancel} page={page} pages={payload.pagination.pages} total={payload.pagination.total} onPage={(nextPage) => updateParams({ page: nextPage })} busyId={busyId} /> : <EmptyState title={search ? 'No results found' : view.empty} description={search ? `Try a different recipient or subject for “${search}”.` : view.emptyHint} action={!search ? <Link className="button button-secondary button-small" to="/compose"><Plus size={15} />Compose email</Link> : undefined} />}
    </section>
  </div>;
}
