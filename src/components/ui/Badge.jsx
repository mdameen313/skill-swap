import { STATUS_COLORS } from '../../lib/constants';

export default function Badge({ status, className = '' }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors} ${className}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
