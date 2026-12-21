import { Link, useLocation } from 'react-router-dom';
import NowServingBanner from '../components/NowServingBanner';
import TokenCard from '../components/TokenCard';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import { getTokenPositionInfo } from '../services/queueStorage';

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

  const positionInfo = activeToken
    ? getTokenPositionInfo(activeToken, queue, avgServiceMinutes)
    : null;

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>My Token</h1>
        <div className="header-actions">
          <Link to="/queue" className="btn btn-secondary">
            Queue Status
          </Link>
          <Link to="/generate" className="btn btn-primary">
            New Token
          </Link>
        </div>
      </div>

      {createdTokenNumber && activeToken?.tokenNumber === createdTokenNumber && (
        <div className="notice notice--success" role="status">
          Token <strong>{createdTokenNumber}</strong> has been added to the
          waiting queue.
        </div>
      )}

      {isUserBeingServed && (
        <div className="notice notice--serving" role="alert">
          It&apos;s your turn. Token <strong>{activeToken.tokenNumber}</strong>{' '}
          is now being served at the counter.
        </div>
      )}

      {activeToken?.status === QUEUE_STATUSES.COMPLETED && (
        <div className="notice notice--info" role="status">
          Token <strong>{activeToken.tokenNumber}</strong> is completed.
        </div>
      )}

      <NowServingBanner
        servingToken={currentlyServing}
        nextToken={nextWaiting}
        waitingCount={stats.waiting}
        maskPublicInfo={!isUserBeingServed}
        isUserToken={isUserBeingServed}
        compact
      />

      <TokenCard token={activeToken} positionInfo={positionInfo} />
    </div>
  );
}
