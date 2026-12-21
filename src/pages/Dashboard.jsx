import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  ListOrdered,
  MapPin,
  Printer,
  Ticket,
  Users,
} from 'lucide-react';
import NowServingBanner from '../components/NowServingBanner';
import QueueTable from '../components/QueueTable';
import StatCard from '../components/StatCard';
import { SHOP_INFO } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import {
  formatWaitTime,
  getActiveQueue,
  isShopOpenNow,
} from '../services/queueStorage';

export default function Dashboard() {
  const {
    queue,
    activeToken,
    avgServiceMinutes,
    serviceBreakdown,
    currentlyServing,
    nextWaiting,
    stats,
    isUserBeingServed,
  } = useQueue();

  const activePreview = getActiveQueue(queue).slice(0, 5);
  const shopOpen = isShopOpenNow();

  return (
    <div className="page-stack">
      <section className="hero-card">
        <div className="hero-copy">
          <div className="hero-kicker-row">
            <span className="hero-kicker">Campus Print &amp; Supplies Desk</span>
            <span
              className={`shop-open-pill ${shopOpen ? 'is-open' : 'is-closed'}`}
            >
              {shopOpen ? 'Open Now' : 'Closed'}
            </span>
          </div>
          <h1>{SHOP_INFO.name}</h1>
          <p className="hero-meta">
            <span>
              <MapPin size={14} aria-hidden="true" />
              {SHOP_INFO.location}
            </span>
            <span>
              <Clock size={14} aria-hidden="true" />
              {SHOP_INFO.hours}
            </span>
          </p>
        </div>

        <div className="hero-actions">
          <Link className="btn btn-primary" to="/generate">
            Request Token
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
            <h2>Quick Request by Service</h2>
            <p className="muted-text">
              Pick a service to pre-fill a token request, with active queue
              counts per counter service.
            </p>
          </div>
        </div>

        <div className="service-grid">
          {serviceBreakdown.map(({ category, activeCount }) => (
            <Link
              key={category}
              to={`/generate?service=${encodeURIComponent(category)}`}
              className="service-shortcut"
            >
              <div className="service-shortcut-top">
                <Printer size={16} aria-hidden="true" />
                <ArrowRight size={14} className="service-arrow" aria-hidden="true" />
              </div>
              <strong>{category}</strong>
              <span>
                {activeCount === 0
                  ? 'No active queue'
                  : `${activeCount} active ${activeCount === 1 ? 'request' : 'requests'}`}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Active Queue Preview</h2>
            <p className="muted-text">
              Next tokens in first-come, first-served order.
            </p>
          </div>
          <Link to="/queue" className="btn btn-secondary btn-sm">
            View Full Queue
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
