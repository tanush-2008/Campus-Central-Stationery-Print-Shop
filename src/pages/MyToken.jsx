import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Volume2, VolumeX } from 'lucide-react';
import NowServingBanner from '../components/NowServingBanner';
import TokenCard from '../components/TokenCard';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import {
  cancelWaitingToken,
  findTokenInQueue,
  getTokenPositionInfo,
  saveActiveToken,
} from '../services/queueStorage';

const DEFAULT_TITLE = 'Campus Stationery Queue Management System';

function playCounterChime() {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.26);
    });
  } catch {
    // Ignore browser audio restrictions
  }
}

export default function MyToken() {
  const location = useLocation();
  const createdTokenNumber = location.state?.createdTokenNumber || null;

  const {
    queue,
    activeToken,
    avgServiceMinutes,
    currentlyServing,
    nextWaiting,
    stats,
    isUserBeingServed,
  } = useQueue();

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [cancelledNumber, setCancelledNumber] = useState(null);
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupFeedback, setLookupFeedback] = useState(null);
  const prevServedRef = useRef(isUserBeingServed);

  useEffect(() => {
    if (isUserBeingServed && activeToken) {
      document.title = `(Your Turn!) ${activeToken.tokenNumber} — Campus Stationery`;
      if (soundEnabled && !prevServedRef.current) {
        playCounterChime();
      }
    } else {
      document.title = DEFAULT_TITLE;
    }
    prevServedRef.current = isUserBeingServed;

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [isUserBeingServed, activeToken, soundEnabled]);

  const positionInfo = activeToken
    ? getTokenPositionInfo(activeToken, queue, avgServiceMinutes)
    : null;

  const handleCancelToken = (tokenId) => {
    const result = cancelWaitingToken(tokenId);
    if (result.changed) {
      setCancelledNumber(result.cancelledToken.tokenNumber);
      setLookupFeedback(null);
    }
  };

  const handleLookupSubmit = (event) => {
    event.preventDefault();
    const trimmed = lookupQuery.trim();
    if (!trimmed) {
      setLookupFeedback({
        type: 'warning',
        text: 'Enter a token number (e.g. ST-005) or student ID.',
      });
      return;
    }

    const match = findTokenInQueue(trimmed, queue);
    if (!match) {
      setLookupFeedback({
        type: 'warning',
        text: `No token found matching "${trimmed}".`,
      });
      return;
    }

    saveActiveToken(match.id);
    setCancelledNumber(null);
    setLookupQuery('');
    setLookupFeedback({
      type: 'success',
      text: `Now tracking token ${match.tokenNumber} (${match.studentName}).`,
    });
  };

  return (
    <div className="page-stack">
      <div className="page-header no-print">
        <h1>My Token</h1>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-pressed={soundEnabled}
            title="Play a chime when your token is called"
          >
            {soundEnabled ? (
              <>
                <Volume2 size={15} aria-hidden="true" />
                Sound On
              </>
            ) : (
              <>
                <VolumeX size={15} aria-hidden="true" />
                Sound Off
              </>
            )}
          </button>
          <Link to="/queue" className="btn btn-secondary">
            Queue Status
          </Link>
          <Link to="/generate" className="btn btn-primary">
            New Token
          </Link>
        </div>
      </div>

      <section className="card lookup-card no-print">
        <form className="lookup-form" onSubmit={handleLookupSubmit}>
          <div className="lookup-copy">
            <label htmlFor="tokenLookup">Track Existing Token</label>
            <p className="muted-text">
              Enter a token number (e.g. <span className="mono-text">ST-005</span>)
              or Student ID to view it here.
            </p>
          </div>
          <div className="lookup-controls">
            <div className="search-field">
              <Search size={15} aria-hidden="true" />
              <input
                id="tokenLookup"
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Token # or Student ID"
                aria-label="Track token by token number or student ID"
              />
            </div>
            <button type="submit" className="btn btn-secondary">
              Find Token
            </button>
          </div>
        </form>
        {lookupFeedback && (
          <div className={`notice notice--${lookupFeedback.type} lookup-notice`} role="status">
            {lookupFeedback.text}
          </div>
        )}
      </section>

      {cancelledNumber && !activeToken && (
        <div className="notice notice--info no-print" role="status">
          Token <strong className="mono-text">{cancelledNumber}</strong> has
          been cancelled and removed from the waiting queue.
        </div>
      )}

      {createdTokenNumber && activeToken?.tokenNumber === createdTokenNumber && (
        <div className="notice notice--success no-print" role="status">
          Token <strong className="mono-text">{createdTokenNumber}</strong> has
          been added to the waiting queue.
        </div>
      )}

      {isUserBeingServed && (
        <div className="notice notice--serving no-print" role="alert">
          It&apos;s your turn. Token{' '}
          <strong className="mono-text">{activeToken.tokenNumber}</strong> is
          now being served at the counter.
        </div>
      )}

      {activeToken?.status === QUEUE_STATUSES.COMPLETED && (
        <div className="notice notice--info no-print" role="status">
          Token <strong className="mono-text">{activeToken.tokenNumber}</strong>{' '}
          is completed.
        </div>
      )}

      <div className="no-print">
        <NowServingBanner
          servingToken={currentlyServing}
          nextToken={nextWaiting}
          waitingCount={stats.waiting}
          maskPublicInfo={!isUserBeingServed}
          isUserToken={isUserBeingServed}
          compact
        />
      </div>

      <TokenCard
        token={activeToken}
        positionInfo={positionInfo}
        onCancelToken={handleCancelToken}
      />
    </div>
  );
}
