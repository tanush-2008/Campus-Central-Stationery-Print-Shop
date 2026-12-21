import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Ticket, Trash2 } from 'lucide-react';
import { QUEUE_STATUSES, SHOP_INFO } from '../data/sampleQueue';
import { formatDateTime, formatWaitTime } from '../services/queueStorage';

function getStatusClass(status) {
  if (status === QUEUE_STATUSES.SERVING) return 'status-serving';
  if (status === QUEUE_STATUSES.COMPLETED) return 'status-completed';
  return 'status-waiting';
}

const PROGRESS_STEPS = ['Queued', 'Next in Line', 'At Counter', 'Completed'];

function getActiveStepIndex(token, positionInfo) {
  if (token.status === QUEUE_STATUSES.COMPLETED) return 3;
  if (token.status === QUEUE_STATUSES.SERVING) return 2;
  if (positionInfo && positionInfo.aheadCount === 0) return 1;
  return 0;
}

export default function TokenCard({
  token,
  positionInfo = null,
  onCancelToken = null,
}) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);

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
  const currentStep = getActiveStepIndex(token, positionInfo);
  const canCancel =
    token.status === QUEUE_STATUSES.WAITING && typeof onCancelToken === 'function';

  return (
    <div className="card token-card ticket-stub">
      <div className="ticket-shop-strip">
        <span>{SHOP_INFO.name}</span>
        <span>{SHOP_INFO.location}</span>
      </div>

      <div className="token-card-header">
        <div>
          <span className="token-card-eyebrow">Queue Token</span>
          <h2 className="token-card-number mono-text">{token.tokenNumber}</h2>
        </div>
        <span className={`status-badge ${statusClass}`}>{token.status}</span>
      </div>

      <ol className="token-progress" aria-label="Token progress">
        {PROGRESS_STEPS.map((stepLabel, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          return (
            <li
              key={stepLabel}
              className={`progress-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`.trim()}
            >
              <span className="step-dot" aria-hidden="true" />
              <span className="step-label">{stepLabel}</span>
            </li>
          );
        })}
      </ol>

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

      <div className="ticket-perforation" aria-hidden="true" />

      <dl className="token-details-grid">
        <div className="token-detail-item">
          <dt>Student Name</dt>
          <dd>{token.studentName}</dd>
        </div>
        <div className="token-detail-item">
          <dt>Student ID</dt>
          <dd className="mono-text">{token.studentId}</dd>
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

      <div className="ticket-footer-actions no-print">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => window.print()}
        >
          <Printer size={14} aria-hidden="true" />
          Print Ticket
        </button>

        {canCancel &&
          (confirmingCancel ? (
            <div className="cancel-confirm-group">
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  setConfirmingCancel(false);
                  onCancelToken(token.id);
                }}
              >
                Confirm Cancel
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmingCancel(false)}
              >
                Keep Token
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmingCancel(true)}
            >
              <Trash2 size={14} aria-hidden="true" />
              Leave Queue
            </button>
          ))}
      </div>
    </div>
  );
}
