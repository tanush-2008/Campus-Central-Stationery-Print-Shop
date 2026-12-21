import { useNavigate } from 'react-router-dom';
import { Clock, Ticket, Users } from 'lucide-react';
import TokenForm from '../components/TokenForm';
import { useQueue } from '../hooks/useQueue';
import {
  addTokenToQueue,
  formatWaitTime,
  generateNextTokenNumber,
} from '../services/queueStorage';

export default function GenerateToken() {
  const navigate = useNavigate();
  const { queue, avgServiceMinutes, stats, currentlyServing } = useQueue();
  const nextTokenPreview = generateNextTokenNumber(queue);

  const handleTokenSubmit = (formData) => {
    const { token } = addTokenToQueue(formData);
    navigate('/my-token', {
      state: { createdTokenNumber: token.tokenNumber },
    });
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

      <div className="generate-layout">
        <TokenForm onSubmitToken={handleTokenSubmit} />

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
                <strong>{nextTokenPreview}</strong>
              </div>
            </li>
            <li>
              <Ticket size={16} aria-hidden="true" />
              <div>
                <span className="snapshot-label">Now Serving</span>
                <strong>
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
