import { LoaderCircle, MailX, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading your emails…' }) {
  return <div className="state-card"><LoaderCircle className="spin" size={23} /><span>{label}</span></div>;
}

export function ErrorState({ message, onRetry }) {
  return <div className="state-card state-error"><MailX size={24} /><strong>We couldn’t load this page</strong><span>{message}</span>{onRetry && <button className="button button-secondary button-small" onClick={onRetry}><RefreshCw size={15} />Try again</button>}</div>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><span className="empty-icon"><MailX size={24} /></span><h3>{title}</h3><p>{description}</p>{action}</div>;
}
