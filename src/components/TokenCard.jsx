import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { formatDateTime, formatWaitTime } from '../services/queueStorage';

function getStatusClass(status) {
  if (status === QUEUE_STATUSES.SERVING) return 'status-serving';
  if (status === QUEUE_STATUSES.COMPLETED) return 'status-completed';
  return 'status-waiting';
}

export default function TokenCard({ token, positionInfo = null }) {
  if (!token) {
    return (
      <div className="card empty-state">
        <Ticket size={24} className="empty-icon" aria-hidden="true" />
        <h2>No Active Token</h2>
        <p>
          You haven&apos;t generated a token yet. Request one to view your
          queue position.
        </p>
        <Link to="/generate" className="btn btn-primary">
          Generate Token
        </Link>
      </div>
    );
  }

  const statusClass = getStatusClass(token.status);

  return (
    <div className="card token-card">
      <div className="token-card-header">
        <div>
          <span className="token-card-eyebrow">Token Number</span>
          <h2 className="token-card-number">{token.tokenNumber}</h2>
        </div>
        <span className={`status-badge ${statusClass}`}>{token.status}</span>
      </div>

      {positionInfo && (
        <div className={`token-position-box token-position-box--${statusClass}`}>
          <strong>
            {token.status === QUEUE_STATUSES.SERVING
              ? 'At the Counter'
              : token.status === QUEUE_STATUSES.COMPLETED
                ? 'Completed'
                : positionInfo.totalAhead === 0
                  ? 'Next in Line'
                  : `Est. Wait: ${formatWaitTime(positionInfo.estimatedMinutes)}`}
          </strong>
          <p>
            {positionInfo.message}
            {token.status === QUEUE_STATUSES.WAITING &&
            positionInfo.totalAhead > 0
              ? ` (${positionInfo.avgServiceMinutes} min/token)`
              : ''}
          </p>
        </div>
      )}

      <dl className="token-details-grid">
        <div className="token-detail-item">
          <dt>Student Name</dt>
          <dd>{token.studentName}</dd>
        </div>
        <div className="token-detail-item">
          <dt>Student ID</dt>
          <dd>{token.studentId}</dd>
        </div>
        <div className="token-detail-item">
          <dt>Department</dt>
          <dd>
            {token.department}
            {token.yearOfStudy ? ` (${token.yearOfStudy})` : ''}
          </dd>
        </div>
        <div className="token-detail-item">
          <dt>Service</dt>
          <dd>{token.serviceType}</dd>
        </div>
        <div className="token-detail-item token-detail-item--full">
          <dt>Requested On</dt>
          <dd>{formatDateTime(token.createdAt)}</dd>
        </div>
        {token.description && (
          <div className="token-detail-item token-detail-item--full">
            <dt>Notes</dt>
            <dd>{token.description}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
