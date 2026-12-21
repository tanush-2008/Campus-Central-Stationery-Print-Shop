import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Ticket, Users } from 'lucide-react';
import TokenForm from '../components/TokenForm';
import { QUEUE_STATUSES, SERVICE_CATEGORIES } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import {
  addTokenToQueue,
  clearSavedStudentProfile,
  formatWaitTime,
  generateNextTokenNumber,
  loadSavedStudentProfile,
} from '../services/queueStorage';

export default function GenerateToken() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedService = searchParams.get('service') || '';
  const initialService = SERVICE_CATEGORIES.includes(requestedService)
    ? requestedService
    : SERVICE_CATEGORIES[0];

  const [savedProfile, setSavedProfile] = useState(() =>
    loadSavedStudentProfile()
  );

  const {
    queue,
    activeToken,
    avgServiceMinutes,
    stats,
    currentlyServing,
  } = useQueue();

  const nextTokenPreview = generateNextTokenNumber(queue);
  const hasOngoingToken =
    activeToken && activeToken.status !== QUEUE_STATUSES.COMPLETED;

  const handleTokenSubmit = (formData) => {
    const { token } = addTokenToQueue(formData);
    navigate('/my-token', {
      state: { createdTokenNumber: token.tokenNumber },
    });
  };

  const handleClearSavedProfile = () => {
    clearSavedStudentProfile();
    setSavedProfile(null);
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Generate Token</h1>
          <p className="page-subtitle">
            Enter your details and choose a stationery or print service to join
            the queue.
          </p>
        </div>
      </div>

      {hasOngoingToken && (
        <div className="notice notice--info notice-with-action" role="status">
          <span>
            You already have an active token (
            <strong className="mono-text">{activeToken.tokenNumber}</strong> ·{' '}
            {activeToken.status}). Generating another token will replace your
            tracked ticket in this browser.
          </span>
          <Link to="/my-token" className="btn btn-secondary btn-sm">
            View My Token
          </Link>
        </div>
      )}

      <div className="generate-layout">
        <TokenForm
          onSubmitToken={handleTokenSubmit}
          initialService={initialService}
          savedProfile={savedProfile}
          onClearSavedProfile={handleClearSavedProfile}
        />

        <aside className="card generate-summary">
          <h2>Queue Snapshot</h2>
          <p className="muted-text">
            Estimated wait is based on {stats.peopleAhead} ahead at{' '}
            {avgServiceMinutes} min/token.
          </p>

          <ul className="snapshot-list">
            <li>
              <Ticket size={16} aria-hidden="true" />
              <div>
                <span className="snapshot-label">Next Token Number</span>
                <strong className="mono-text">{nextTokenPreview}</strong>
              </div>
            </li>
            <li>
              <Ticket size={16} aria-hidden="true" />
              <div>
                <span className="snapshot-label">Now Serving</span>
                <strong className="mono-text">
                  {currentlyServing ? currentlyServing.tokenNumber : 'None'}
                </strong>
              </div>
            </li>
            <li>
              <Users size={16} aria-hidden="true" />
              <div>
                <span className="snapshot-label">People Ahead</span>
                <strong>{stats.peopleAhead}</strong>
              </div>
            </li>
            <li>
              <Clock size={16} aria-hidden="true" />
              <div>
                <span className="snapshot-label">Estimated Wait</span>
                <strong>
                  {stats.estimatedWaitMinutes > 0
                    ? formatWaitTime(stats.estimatedWaitMinutes)
                    : 'No wait'}
                </strong>
              </div>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
