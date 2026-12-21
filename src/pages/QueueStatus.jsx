import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import NowServingBanner from '../components/NowServingBanner';
import QueueTable from '../components/QueueTable';
import { SERVICE_CATEGORIES } from '../data/sampleQueue';
import { useQueue } from '../hooks/useQueue';
import { filterQueueByTab, formatWaitTime } from '../services/queueStorage';

const FILTER_TABS = [
  { id: 'active', label: 'Active Queue' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'completed', label: 'Completed' },
  { id: 'all', label: 'All' },
];

export default function QueueStatus() {
  const {
    queue,
    activeToken,
    avgServiceMinutes,
    currentlyServing,
    nextWaiting,
    stats,
    tabCounts,
    isUserBeingServed,
  } = useQueue();

  const [activeTab, setActiveTab] = useState('active');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [maskNames, setMaskNames] = useState(true);

  const visibleItems = useMemo(() => {
    const baseList = filterQueueByTab(queue, activeTab);
    const query = searchQuery.trim().toLowerCase();

    return baseList.filter((item) => {
      const matchesService =
        serviceFilter === 'ALL' || item.serviceType === serviceFilter;
      if (!matchesService) return false;

      if (!query) return true;
      return (
        item.tokenNumber.toLowerCase().includes(query) ||
        item.department.toLowerCase().includes(query) ||
        item.serviceType.toLowerCase().includes(query) ||
        (!maskNames && item.studentName.toLowerCase().includes(query))
      );
    });
  }, [queue, activeTab, serviceFilter, searchQuery, maskNames]);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Queue Status</h1>
          <p className="page-subtitle">
            Ordered first-come, first-served. Est. wait for new token:{' '}
            <strong>{formatWaitTime(stats.estimatedWaitMinutes)}</strong> (
            {stats.peopleAhead} ahead · {avgServiceMinutes} min/token).
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setMaskNames((prev) => !prev)}
        >
          {maskNames ? 'Show Full Names' : 'Mask Names'}
        </button>
      </div>

      <NowServingBanner
        servingToken={currentlyServing}
        nextToken={nextWaiting}
        waitingCount={stats.waiting}
        maskPublicInfo={maskNames}
        isUserToken={isUserBeingServed}
      />

      <section className="card">
        <div className="toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Queue status filter">
            {FILTER_TABS.map((tab) => (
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
                placeholder="Search token, dept, service..."
                aria-label="Search queue tokens"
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
          </div>
        </div>

        <QueueTable
          items={visibleItems}
          showActions={false}
          maskStudentInfo={maskNames}
          activeTokenId={activeToken?.id || null}
          emptyTitle={
            activeTab === 'waiting'
              ? 'No students waiting'
              : activeTab === 'completed'
                ? 'No completed tokens'
                : 'No matching tokens'
          }
          emptyDescription={
            searchQuery || serviceFilter !== 'ALL'
              ? 'Try clearing your search or changing the filter.'
              : 'New tokens will appear here.'
          }
        />
      </section>
    </div>
  );
}
