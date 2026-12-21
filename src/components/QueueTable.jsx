import { CheckCircle2, Inbox, Play, RotateCcw } from 'lucide-react';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import {
  formatTimeOnly,
  maskStudentId,
  maskStudentName,
} from '../services/queueStorage';

function getStatusClass(status) {
  if (status === QUEUE_STATUSES.SERVING) return 'status-serving';
  if (status === QUEUE_STATUSES.COMPLETED) return 'status-completed';
  return 'status-waiting';
}

export default function QueueTable({
  items = [],
  showActions = false,
  showNotes = false,
  maskStudentInfo = false,
  activeTokenId = null,
  emptyTitle = 'No queue entries found',
  emptyDescription = 'There are no tokens matching this view right now.',
  onServeToken,
  onCompleteToken,
  onRequeueToken,
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state empty-state--inline">
        <span className="empty-state-icon" aria-hidden="true">
          <Inbox size={24} />
        </span>
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="queue-table">
        <thead>
          <tr>
            <th scope="col">Token #</th>
            <th scope="col">Student</th>
            <th scope="col">Department</th>
            <th scope="col">Service Type</th>
            <th scope="col">Requested</th>
            <th scope="col">Status</th>
            {showActions && <th scope="col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const statusClass = getStatusClass(item.status);
            const isServing = item.status === QUEUE_STATUSES.SERVING;
            const isCompleted = item.status === QUEUE_STATUSES.COMPLETED;
            const isMine = activeTokenId && item.id === activeTokenId;

            const nameDisplay = maskStudentInfo
              ? maskStudentName(item.studentName)
              : item.studentName;
            const idDisplay = maskStudentInfo
              ? maskStudentId(item.studentId)
              : item.studentId;

            return (
              <tr
                key={item.id}
                className={`${isServing ? 'row-serving' : ''} ${isMine ? 'row-mine' : ''}`.trim()}
              >
                <td className="cell-token">
                  <span className="token-pill mono-text">{item.tokenNumber}</span>
                  {isMine && <span className="mine-badge">You</span>}
                </td>
                <td>
                  <div className="student-cell">
                    <strong>{nameDisplay}</strong>
                    <span className="student-id mono-text">{idDisplay}</span>
                  </div>
                </td>
                <td>{item.department}</td>
                <td>
                  <div className="service-cell">
                    <span className="service-tag">{item.serviceType}</span>
                    {showNotes && item.description && (
                      <span className="service-note">{item.description}</span>
                    )}
                  </div>
                </td>
                <td className="cell-time">{formatTimeOnly(item.createdAt)}</td>
                <td>
                  <span className={`status-badge ${statusClass}`}>
                    {item.status}
                  </span>
                </td>
                {showActions && (
                  <td className="cell-actions">
                    <div className="table-actions">
                      {isServing && onRequeueToken ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => onRequeueToken(item.id)}
                          title={`Return ${item.tokenNumber} to Waiting queue (no-show)`}
                        >
                          <RotateCcw size={13} aria-hidden="true" />
                          Return to Waiting
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-serve"
                          disabled={isServing || isCompleted}
                          onClick={() => onServeToken && onServeToken(item.id)}
                          title={
                            isServing
                              ? 'Already being served'
                              : isCompleted
                                ? 'Completed token cannot be served'
                                : `Mark ${item.tokenNumber} as Currently Serving`
                          }
                        >
                          <Play size={13} aria-hidden="true" />
                          Mark Serving
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-complete"
                        disabled={isCompleted}
                        onClick={() => onCompleteToken && onCompleteToken(item.id)}
                        title={
                          isCompleted
                            ? 'Already completed'
                            : `Mark ${item.tokenNumber} as Completed`
                        }
                      >
                        <CheckCircle2 size={13} aria-hidden="true" />
                        Mark Completed
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
