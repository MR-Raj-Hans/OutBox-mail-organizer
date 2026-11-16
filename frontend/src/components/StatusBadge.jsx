import { Check, CircleAlert, Clock3, LoaderCircle, Ban } from 'lucide-react';

const config = {
  scheduled: { label: 'Scheduled', Icon: Clock3 },
  sending: { label: 'Sending', Icon: LoaderCircle },
  sent: { label: 'Sent', Icon: Check },
  failed: { label: 'Failed', Icon: CircleAlert },
  cancelled: { label: 'Cancelled', Icon: Ban },
};

export default function StatusBadge({ status }) {
  const { label, Icon } = config[status] ?? config.scheduled;
  return <span className={`status-badge status-${status}`}><Icon size={14} />{label}</span>;
}
