import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ListOrdered, Ticket, Users } from 'lucide-react';
import NowServingBanner from '../components/NowServingBanner';
import QueueTable from '../components/QueueTable';
import StatCard from '../components/StatCard';
import { useQueue } from '../hooks/useQueue';
import {
  MAX_AVG_SERVICE_MINUTES,
  MIN_AVG_SERVICE_MINUTES,
  callNextToken,
  filterQueueByTab,
  formatWaitTime,
  markTokenCompleted,
  markTokenServing,
  resetQueueStorage,
  saveAvgServiceDuration,
} from '../services/queueStorage';

const ADMIN_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'completed', label: 'Completed' },
];

export default function AdminDashboard() {
  const {
    queue,
    avgServiceMinutes,
    currentlyServing,
    nextWaiting,
    stats,
    tabCounts,
  } = useQueue();
  const [adminNotice, setAdminNotice] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [durationInput, setDurationInput] = useState(String(avgServiceMinutes));

  useEffect(() => {
    setDurationInput(String(avgServiceMinutes));
  }, [avgServiceMinutes]);

  const showNotice = (type, text) => {
    setAdminNotice({ type, text });
  };

  const handleCallNext = () => {
    setConfirmingReset(false);
    const result = callNextToken();

    if (!result.changed) {
      showNotice('info', 'No waiting or serving tokens left in the queue.');
      return;
    }

    if (result.previousToken && result.nextToken) {
      showNotice(
        'success',
        `Completed ${result.previousToken.tokenNumber} and called ${result.nextToken.tokenNumber}.`
      );
    } else if (result.nextToken) {
      showNotice(
        'success',
        `Now serving ${result.nextToken.tokenNumber} (${result.nextToken.serviceType}).`
      );
    } else if (result.previousToken) {
      showNotice(
        'info',
        `Completed ${result.previousToken.tokenNumber}. Queue is now empty.`
      );
    }
  };

  const handleServeToken = (tokenId) => {
    setConfirmingReset(false);
    const result = markTokenServing(tokenId);

    if (!result.changed) {
      showNotice('info', 'Token cannot be moved to Currently Serving.');
      return;
    }

    if (result.previousToken) {
      showNotice(
        'success',
        `Completed ${result.previousToken.tokenNumber} and set ${result.target.tokenNumber} to Currently Serving.`
      );
    } else {
      showNotice(
        'success',
        `Set ${result.target.tokenNumber} to Currently Serving.`
      );
    }
  };

  const handleCompleteToken = (tokenId) => {
    setConfirmingReset(false);
    const result = markTokenCompleted(tokenId);

    if (!result.changed) {
      return;
    }

    showNotice('success', `Marked ${result.target.tokenNumber} as Completed.`);
  };

  const handleResetQueue = () => {
    setConfirmingReset(false);
    resetQueueStorage();
    showNotice('info', 'Queue reset to sample entries.');
  };

  const handleDurationSubmit = (event) => {
    event.preventDefault();
    setConfirmingReset(false);

    try {
      const saved = saveAvgServiceDuration(durationInput);
      showNotice(
        'success',
        `Updated average service duration to ${saved} min/token.`
      );
    } catch (error) {
      showNotice('warning', error.message);
    }
  };

  const displayedQueue = useMemo(
    () => filterQueueByTab(queue, activeTab),
    [queue, activeTab]
  );

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">
            Call the next token, update statuses, or adjust average service
            duration.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCallNext}
            disabled={!currentlyServing && !nextWaiting}
          >
            Call Next Token
          </button>
          {confirmingReset ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetQueue}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmingReset(false)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConfirmingReset(true)}
            >
              Reset Sample Queue
            </button>
          )}
        </div>
      </div>

      {adminNotice && (
        <div
          className={`notice notice--${adminNotice.type}`}
          role="status"
          aria-live="polite"
        >
          {adminNotice.text}
        </div>
      )}

      <NowServingBanner
        servingToken={currentlyServing}
        nextToken={nextWaiting}
        waitingCount={stats.waiting}
        maskPublicInfo={false}
        action={
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCallNext}
            disabled={!currentlyServing && !nextWaiting}
          >
            {nextWaiting
              ? `Call Next (${nextWaiting.tokenNumber})`
              : currentlyServing
                ? `Complete ${currentlyServing.tokenNumber}`
                : 'Queue Empty'}
          </button>
        }
      />

      <div className="stats-row">
        <StatCard label="Total Tokens" value={stats.total} icon={ListOrdered} />
        <StatCard label="Waiting Tokens" value={stats.waiting} icon={Users} />
        <StatCard
          label="Currently Serving"
          value={currentlyServing ? currentlyServing.tokenNumber : 'None'}
          icon={Ticket}
        />
        <StatCard
          label="Completed Tokens"
          value={stats.completed}
          icon={CheckCircle2}
        />
      </div>

      <section className="card duration-config-card">
        <form className="duration-form" onSubmit={handleDurationSubmit} noValidate>
          <div className="duration-copy">
            <label htmlFor="avgServiceMinutes">
              Average Service Duration (mins/token)
            </label>
            <p className="muted-text">
              Current wait estimate for a new token:{' '}
              <strong>{formatWaitTime(stats.estimatedWaitMinutes)}</strong> (
              {stats.peopleAhead} ahead × {avgServiceMinutes} min/token).
            </p>
          </div>
          <div className="duration-controls">
            <input
              id="avgServiceMinutes"
              type="number"
              min={MIN_AVG_SERVICE_MINUTES}
              max={MAX_AVG_SERVICE_MINUTES}
              step="1"
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              className="duration-input"
              aria-label="Average service duration in minutes"
            />
            <button type="submit" className="btn btn-secondary">
              Save Duration
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <h2>Queue Management</h2>

          <div className="filter-tabs" role="tablist" aria-label="Admin queue filter">
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}{' '}
                <span className="tab-count">{tabCounts[tab.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <QueueTable
          items={displayedQueue}
          showActions={true}
          maskStudentInfo={false}
          onServeToken={handleServeToken}
          onCompleteToken={handleCompleteToken}
          emptyTitle="No tokens in this view"
          emptyDescription="Reset the sample queue or generate a new token."
        />
      </section>
    </div>
  );
}
