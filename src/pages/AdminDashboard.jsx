import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  ListOrdered,
  Lock,
  Search,
  Ticket,
  Users,
} from 'lucide-react';
import NowServingBanner from '../components/NowServingBanner';
import QueueTable from '../components/QueueTable';
import StatCard from '../components/StatCard';
import { SERVICE_CATEGORIES } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import {
  DEMO_ADMIN_PIN,
  MAX_AVG_SERVICE_MINUTES,
  MIN_AVG_SERVICE_MINUTES,
  buildQueueCsv,
  callNextToken,
  clearCompletedTokens,
  filterQueueByTab,
  formatWaitTime,
  isAdminUnlocked,
  lockAdminSession,
  markTokenCompleted,
  markTokenServing,
  requeueServingToken,
  resetQueueStorage,
  saveAvgServiceDuration,
  unlockAdminSession,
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

  const [unlocked, setUnlocked] = useState(() => isAdminUnlocked());
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');

  const [adminNotice, setAdminNotice] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [durationInput, setDurationInput] = useState(String(avgServiceMinutes));

  useEffect(() => {
    setDurationInput(String(avgServiceMinutes));
  }, [avgServiceMinutes]);

  const showNotice = useCallback((type, text) => {
    setAdminNotice({ type, text });
  }, []);

  const handleCallNext = useCallback(() => {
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
  }, [showNotice]);

  useEffect(() => {
    if (!unlocked) return undefined;

    const handleKeyDown = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        return;
      }
      if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        handleCallNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [unlocked, handleCallNext]);

  const handleUnlockSubmit = (event) => {
    event.preventDefault();
    if (!unlockAdminSession(pinInput)) {
      setPinError(`Incorrect staff PIN. Use demo PIN ${DEMO_ADMIN_PIN}.`);
      return;
    }
    setPinError('');
    setPinInput('');
    setUnlocked(true);
  };

  const handleLock = () => {
    lockAdminSession();
    setUnlocked(false);
    setConfirmingReset(false);
    setAdminNotice(null);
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

  const handleRequeueToken = (tokenId) => {
    setConfirmingReset(false);
    const result = requeueServingToken(tokenId);
    if (!result.changed) return;

    showNotice(
      'info',
      `Returned ${result.target.tokenNumber} to the Waiting queue.`
    );
  };

  const handleCompleteToken = (tokenId) => {
    setConfirmingReset(false);
    const result = markTokenCompleted(tokenId);

    if (!result.changed) {
      return;
    }

    showNotice('success', `Marked ${result.target.tokenNumber} as Completed.`);
  };

  const handleClearCompleted = () => {
    setConfirmingReset(false);
    const result = clearCompletedTokens();
    if (!result.changed) {
      showNotice('info', 'No completed tokens to clear.');
      return;
    }
    showNotice(
      'info',
      `Cleared ${result.removedCount} completed ${result.removedCount === 1 ? 'token' : 'tokens'} from view.`
    );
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

  const displayedQueue = useMemo(() => {
    const baseList = filterQueueByTab(queue, activeTab);
    const query = searchQuery.trim().toLowerCase();

    return baseList.filter((item) => {
      const matchesService =
        serviceFilter === 'ALL' || item.serviceType === serviceFilter;
      if (!matchesService) return false;
      if (!query) return true;

      return (
        item.tokenNumber.toLowerCase().includes(query) ||
        item.studentName.toLowerCase().includes(query) ||
        item.studentId.toLowerCase().includes(query) ||
        item.department.toLowerCase().includes(query) ||
        item.serviceType.toLowerCase().includes(query)
      );
    });
  }, [queue, activeTab, searchQuery, serviceFilter]);

  const handleExportCsv = () => {
    setConfirmingReset(false);
    const csv = buildQueueCsv(displayedQueue);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stationery-queue-${dateSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(
      'success',
      `Exported ${displayedQueue.length} queue ${displayedQueue.length === 1 ? 'entry' : 'entries'} to CSV.`
    );
  };

  if (!unlocked) {
    return (
      <div className="page-stack">
        <section className="card admin-gate-card">
          <div className="admin-gate-icon" aria-hidden="true">
            <Lock size={22} />
          </div>
          <h1>Staff Access Required</h1>
          <p className="muted-text">
            Enter the counter staff PIN to call tokens, adjust service duration,
            or manage the queue.
          </p>

          <form className="admin-gate-form" onSubmit={handleUnlockSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="adminPin">Staff PIN</label>
              <div className="pin-input-row">
                <input
                  id="adminPin"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  placeholder="Enter staff PIN"
                  aria-invalid={Boolean(pinError)}
                  aria-describedby={pinError ? 'adminPin-error' : undefined}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {pinError && (
                <p className="field-error" id="adminPin-error" role="alert">
                  {pinError}
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg">
              Unlock Admin Dashboard
            </button>
          </form>

          <p className="admin-demo-hint">
            Demo Staff PIN for evaluation:{' '}
            <strong className="mono-text">{DEMO_ADMIN_PIN}</strong>
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">
            Call the next token (<span className="mono-text">N</span> shortcut),
            review notes, or adjust service duration.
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
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClearCompleted}
            disabled={stats.completed === 0}
          >
            Clear Completed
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
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLock}
            title="Lock Admin Dashboard"
          >
            <Lock size={14} aria-hidden="true" />
            Lock
          </button>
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

          <div className="toolbar-controls">
            <div className="search-field">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search token, student, dept..."
                aria-label="Search admin queue"
              />
            </div>

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              aria-label="Filter by service category"
              className="filter-select"
            >
              <option value="ALL">All Services</option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleExportCsv}
              disabled={displayedQueue.length === 0}
            >
              <Download size={14} aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>

        <QueueTable
          items={displayedQueue}
          showActions={true}
          showNotes={true}
          maskStudentInfo={false}
          onServeToken={handleServeToken}
          onCompleteToken={handleCompleteToken}
          onRequeueToken={handleRequeueToken}
          emptyTitle="No matching tokens"
          emptyDescription="Adjust your search/filter, reset the sample queue, or generate a new token."
        />
      </section>
    </div>
  );
}
