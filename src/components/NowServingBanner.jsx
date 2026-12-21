import { ArrowRight, Bell } from 'lucide-react';
import { maskStudentId, maskStudentName } from '../services/queueStorage';

/**
 * Now-Serving Display: shows the token currently at the counter
 * and updates automatically when the queue advances.
 */
export default function NowServingBanner({
  servingToken,
  nextToken = null,
  waitingCount = 0,
  maskPublicInfo = true,
  isUserToken = false,
  compact = false,
  action = null,
}) {
  const studentDisplay = servingToken
    ? maskPublicInfo
      ? `${maskStudentName(servingToken.studentName)} (${maskStudentId(servingToken.studentId)})`
      : `${servingToken.studentName} (${servingToken.studentId})`
    : '';

  return (
    <section
      className={`now-serving-banner ${compact ? 'is-compact' : ''} ${isUserToken ? 'is-user-turn' : ''}`}
      aria-live="polite"
      aria-label="Now Serving Display"
    >
      <div className="now-serving-main">
        <span className="now-serving-label">Now Serving</span>

        {servingToken ? (
          <div className="now-serving-body">
            <div className="now-serving-token-group">
              <span className="now-serving-token">{servingToken.tokenNumber}</span>
              {isUserToken && (
                <span className="your-turn-badge">
                  <Bell size={13} aria-hidden="true" />
                  Your Token
                </span>
              )}
            </div>

            <div className="now-serving-details">
              <span className="now-serving-service">{servingToken.serviceType}</span>
              <span className="now-serving-meta">
                {studentDisplay} · {servingToken.department}
              </span>
            </div>
          </div>
        ) : (
          <div className="now-serving-body is-idle">
            <span className="now-serving-token is-idle">None</span>
            <p className="now-serving-idle-text">
              {waitingCount > 0
                ? 'Counter is ready for the next waiting token.'
                : 'No students are currently waiting.'}
            </p>
          </div>
        )}
      </div>

      <div className="now-serving-side">
        <div className="up-next-box">
          <span className="up-next-label">Up Next</span>
          {nextToken ? (
            <div className="up-next-value">
              <ArrowRight size={14} aria-hidden="true" />
              <strong>{nextToken.tokenNumber}</strong>
              <span className="up-next-service">{nextToken.serviceType}</span>
            </div>
          ) : (
            <span className="up-next-empty">None</span>
          )}
          <span className="up-next-count">{waitingCount} waiting</span>
        </div>

        {action && <div className="now-serving-action">{action}</div>}
      </div>
    </section>
  );
}
