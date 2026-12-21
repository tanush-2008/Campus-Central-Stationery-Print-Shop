import { Link } from 'react-router-dom';
import { Clock, ListOrdered, Ticket, Users } from 'lucide-react';
import NowServingBanner from '../components/NowServingBanner';
import QueueTable from '../components/QueueTable';
import StatCard from '../components/StatCard';
import { SHOP_INFO } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import { formatWaitTime, getActiveQueue } from '../services/queueStorage';

export default function Dashboard() {
  const {
    queue,
    activeToken,
    avgServiceMinutes,
    currentlyServing,
    nextWaiting,
    stats,
    isUserBeingServed,
  } = useQueue();

  const activePreview = getActiveQueue(queue).slice(0, 5);

  return (
    <div className="page-stack">
      <section className="hero-card">
        <div>
          <h1>{SHOP_INFO.name}</h1>
          <p className="hero-meta">
            {SHOP_INFO.location} · {SHOP_INFO.hours}
          </p>
        </div>

        <div className="hero-actions">
          <Link className="btn btn-primary" to="/generate">
            Generate Token
          </Link>
          <Link className="btn btn-secondary" to="/my-token">
            My Token
          </Link>
          <Link className="btn btn-secondary" to="/queue">
            Queue Status
          </Link>
        </div>
      </section>

      <NowServingBanner
        servingToken={currentlyServing}
        nextToken={nextWaiting}
        waitingCount={stats.waiting}
        maskPublicInfo={!isUserBeingServed}
        isUserToken={isUserBeingServed}
      />

      <div className="stats-row">
        <StatCard
          label="Currently Serving"
          value={currentlyServing ? currentlyServing.tokenNumber : 'None'}
          icon={Ticket}
          subtext={currentlyServing ? currentlyServing.serviceType : 'Counter idle'}
        />
        <StatCard
          label="Students Waiting"
          value={stats.waiting}
          icon={Users}
          subtext={stats.waiting === 1 ? '1 token in line' : `${stats.waiting} tokens in line`}
        />
        <StatCard
          label="Total Tokens"
          value={stats.total}
          icon={ListOrdered}
          subtext={`${stats.completed} completed`}
        />
        <StatCard
          label="Estimated Wait"
          value={formatWaitTime(stats.estimatedWaitMinutes)}
          icon={Clock}
          subtext={`${stats.peopleAhead} ahead · ${avgServiceMinutes} min/token`}
        />
      </div>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Queue Preview</h2>
            <p className="muted-text">
              Next active tokens in first-come, first-served order.
            </p>
          </div>
          <Link to="/queue" className="btn btn-secondary btn-sm">
            View All
          </Link>
        </div>

        <QueueTable
          items={activePreview}
          showActions={false}
          maskStudentInfo={true}
          activeTokenId={activeToken?.id || null}
          emptyTitle="No active tokens"
          emptyDescription="Generate a token to join the queue."
        />
      </section>
    </div>
  );
}
