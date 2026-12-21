import { ArrowRight, Bell } from 'lucide-react';
import { maskStudentId, maskStudentName } from '../services/queueStorage';

/**
 * Now-Serving Counter Display: shows the token currently being served
 * and the next waiting token, updating automatically when the queue advances.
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
      className={`counter-board ${compact ? 'is-compact' : ''} ${isUserToken ? 'is-user-turn' : ''}`}
      aria-live="polite"
      aria-label="Now Serving Display"
    >
      <div className="counter-board-main">
        <div className="counter-board-top">
          <span className="counter-board-label">Now Serving at Counter</span>
          {isUserToken && (
            <span className="your-turn-badge">
              <Bell size={13} aria-hidden="true" />
              Your Token
            </span>
          )}
        </div>

        {servingToken ? (
          <div className="counter-board-body">
            <span className="counter-token-number">
              {servingToken.tokenNumber}
            </span>

            <div className="counter-token-meta">
              <span className="counter-service">{servingToken.serviceType}</span>
              <span className="counter-student">
                {studentDisplay} · {servingToken.department}
              </span>
            </div>
          </div>
        ) : (
          <div className="counter-board-body is-idle">
            <span className="counter-token-number is-idle">—</span>
            <p className="counter-idle-text">
              {waitingCount > 0
                ? 'Counter is ready to call the next waiting token.'
                : 'No students are currently waiting.'}
            </p>
          </div>
        )}
      </div>

      <div className="counter-board-side">
        <div className="up-next-card">
          <span className="up-next-label">Up Next</span>
          {nextToken ? (
            <div className="up-next-value">
              <ArrowRight size={14} aria-hidden="true" />
              <strong className="mono-text">{nextToken.tokenNumber}</strong>
              <span className="up-next-service">{nextToken.serviceType}</span>
            </div>
          ) : (
            <span className="up-next-empty">None</span>
          )}
          <span className="up-next-count">{waitingCount} in waiting queue</span>
        </div>

        {action && <div className="counter-board-action">{action}</div>}
      </div>
    </section>
  );
}
